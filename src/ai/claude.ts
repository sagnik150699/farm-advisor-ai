import 'server-only';

import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';
import type * as z from 'zod/v4';

import { reservationMicroUsd, responseCostMicroUsd } from '@/ai/pricing';
import { isProduction, readEnv } from '@/lib/cf-env';
import { AiResponseError, guardError } from '@/lib/errors';
import { holdBudget, settleBudget } from '@/lib/guard-store';

/**
 * The single door to Claude. Every call goes through `run()`, which holds the
 * worst-case cost against the monthly budget before the request and settles
 * the real cost after it, so no flow can spend money the guard has not seen.
 *
 * Model tiers (owner's choice, 2026-12-02):
 * - vision: photos and soil reports, where a wrong reading costs a crop.
 * - advice: recommendations and follow-up chat.
 * - lookup: the small place/weather/price/soil lookups, kept on the cheapest
 *   model with thinking off, like the flash-lite tier they replaced.
 */
export type Tier = 'vision' | 'advice' | 'lookup';

type TierConfig = {
  model: string;
  /** Models a refusal fallback may serve from. Only used to size the budget hold. */
  fallbackModels: readonly string[];
  effort: 'low' | 'medium' | 'high';
  thinkingOff: boolean;
  timeoutMs: number;
};

const TIERS: Record<Tier, TierConfig> = {
  vision: {
    model: 'claude-opus-5-5',
    fallbackModels: ['claude-opus-5', 'claude-opus-4-8'],
    effort: 'medium',
    thinkingOff: false,
    timeoutMs: 180_000,
  },
  advice: {
    model: 'claude-sonnet-5-5',
    fallbackModels: ['claude-sonnet-5'],
    effort: 'low',
    thinkingOff: false,
    timeoutMs: 120_000,
  },
  lookup: {
    // Claude Haiku 5.5 has no server-side refusal fallback, so none is requested.
    model: 'claude-haiku-5-5',
    fallbackModels: [],
    effort: 'low',
    thinkingOff: true,
    timeoutMs: 45_000,
  },
};

const FALLBACK_BETA = 'server-side-fallback-2026-07-01';

/**
 * Attempts one request can be billed for when the refusal fallback is on: the
 * requested model, then one retry on the model the API picks for the kind of
 * refusal. The budget hold is sized for both.
 */
const ATTEMPTS_WITH_FALLBACK = 2;

/**
 * Answers the API gives before any tokens are billed and that are worth one
 * more try: rate limit, conflict, request timeout, server error, overloaded.
 */
const RETRYABLE_STATUS = new Set([408, 409, 429, 500, 502, 503, 504, 529]);
const RETRY_DELAY_MS = 800;

/** Upper bound used to size the budget hold for one image, whatever its resolution. */
const IMAGE_TOKEN_BOUND = 10_000;
/** Covers the system framing and the structured-output schema. */
const OVERHEAD_TOKENS = 1_000;

type ContentBlock = Anthropic.Beta.Messages.BetaContentBlockParam;
type Content = string | ContentBlock[];

let client: Anthropic | null = null;

function getClient(): Anthropic {
  if (!client) {
    const apiKey = readEnv('ANTHROPIC_API_KEY');
    if (!apiKey) {
      console.error('ANTHROPIC_API_KEY is not set on this Worker.');
      throw guardError('unavailable');
    }
    // Only local runs may point the SDK elsewhere (the end-to-end tests use a
    // stand-in server). Production always talks to Anthropic.
    const baseURL = isProduction ? undefined : readEnv('ANTHROPIC_BASE_URL');
    // The SDK never retries by itself: it would also retry after a timeout or
    // a dropped connection, when the first attempt may already have been
    // billed, and the budget would count only one of the two. `run()` retries
    // the cases that are known to be free.
    client = new Anthropic({ apiKey, maxRetries: 0, ...(baseURL ? { baseURL } : {}) });
  }
  return client;
}

const DATA_URI = /^data:([a-z0-9.+-]+\/[a-z0-9.+-]+);base64,([A-Za-z0-9+/=]+)$/i;

function splitDataUri(dataUri: string): { mediaType: string; data: string } {
  const match = DATA_URI.exec(dataUri);
  if (!match) throw new Error('Expected a base64 data URI.');
  return { mediaType: match[1].toLowerCase().replace('image/jpg', 'image/jpeg'), data: match[2] };
}

type ImageMediaType = 'image/jpeg' | 'image/png' | 'image/gif' | 'image/webp';
const IMAGE_MEDIA_TYPES = new Set<string>(['image/jpeg', 'image/png', 'image/gif', 'image/webp']);

/** Turns an uploaded data URI into a media block, so it is never tokenised as prompt text. */
export function mediaBlock(dataUri: string): ContentBlock {
  const { mediaType, data } = splitDataUri(dataUri);
  if (mediaType === 'application/pdf') {
    return { type: 'document', source: { type: 'base64', media_type: 'application/pdf', data } };
  }
  if (!IMAGE_MEDIA_TYPES.has(mediaType)) {
    throw new Error(`Unsupported upload type: ${mediaType}`);
  }
  return {
    type: 'image',
    source: { type: 'base64', media_type: mediaType as ImageMediaType, data },
  };
}

function estimateInputTokens(system: string, content: Content): number {
  // One token per character is a deliberate over-estimate: it holds for every
  // script the app serves, and the hold is replaced by the real cost anyway.
  let tokens = system.length + OVERHEAD_TOKENS;
  if (typeof content === 'string') return tokens + content.length;
  for (const block of content) {
    if (block.type === 'text') tokens += block.text.length;
    else tokens += IMAGE_TOKEN_BOUND;
  }
  return tokens;
}

type RunOptions = {
  /** Flow name for the usage record. Never put user text here. */
  flow: string;
  tier: Tier;
  system: string;
  content: Content;
  maxTokens: number;
  /** Overrides the tier's thinking effort for one flow. */
  effort?: TierConfig['effort'];
  /** Exact input size from `countInputTokens`, for uploads whose size varies widely. */
  measuredInputTokens?: number;
};

/** Counts a request's input tokens without running it (free of charge). */
export async function countInputTokens(
  options: Pick<RunOptions, 'tier' | 'system' | 'content'>
): Promise<number> {
  const config = TIERS[options.tier];
  const result = await getClient().beta.messages.countTokens(
    {
      model: config.model,
      system: options.system,
      messages: [{ role: 'user', content: options.content }],
    },
    { timeout: 30_000 }
  );
  return result.input_tokens;
}

async function run<Schema extends z.ZodType | undefined>(
  options: RunOptions,
  schema: Schema
) {
  const config = TIERS[options.tier];
  const anthropic = getClient();

  const estimatedInput =
    options.measuredInputTokens !== undefined
      ? options.measuredInputTokens + OVERHEAD_TOKENS
      : estimateInputTokens(options.system, options.content);
  const useFallback = config.fallbackModels.length > 0;
  const hold = await holdBudget(
    reservationMicroUsd(
      [config.model, ...config.fallbackModels],
      estimatedInput,
      options.maxTokens,
      useFallback ? ATTEMPTS_WITH_FALLBACK : 1
    )
  );

  const request = () =>
    anthropic.beta.messages.parse(
      {
        model: config.model,
        max_tokens: options.maxTokens,
        system: options.system,
        messages: [{ role: 'user', content: options.content }],
        output_config: {
          effort: options.effort ?? config.effort,
          ...(schema ? { format: betaZodOutputFormat(schema) } : {}),
        },
        ...(config.thinkingOff ? { thinking: { type: 'disabled' as const } } : {}),
        // A safety classifier can decline a harmless farming question. The
        // fallback lets another model answer instead of failing the farmer.
        ...(useFallback ? { betas: [FALLBACK_BETA], fallbacks: 'default' as const } : {}),
      },
      { timeout: config.timeoutMs }
    );

  let response: Awaited<ReturnType<typeof request>>;
  for (let attempt = 1; ; attempt += 1) {
    try {
      response = await request();
      break;
    } catch (error) {
      // An error that carries an HTTP status was rejected before any tokens
      // were billed. A dropped connection or a timeout may have been billed:
      // the hold stays in place and the call is not tried again.
      const status = error instanceof Anthropic.APIError ? error.status : undefined;
      if (typeof status !== 'number') throw error;
      if (attempt === 1 && RETRYABLE_STATUS.has(status)) {
        await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
        continue;
      }
      await settleBudget(hold, 0);
      throw error;
    }
  }

  const usage = response.usage;
  const cost = responseCostMicroUsd(config.model, response.model, usage);
  const record = {
    flow: options.flow,
    model: response.model,
    inputTokens:
      (usage.input_tokens ?? 0) +
      (usage.cache_creation_input_tokens ?? 0) +
      (usage.cache_read_input_tokens ?? 0),
    outputTokens: usage.output_tokens ?? 0,
  };
  await settleBudget(hold, cost, record);
  // One line per call in the Worker's logs: what ran and what it cost. No user text.
  console.log(JSON.stringify({ event: 'ai_call', ...record, costMicroUsd: cost }));

  if (response.stop_reason === 'refusal') {
    throw new AiResponseError(`${options.flow}: the model declined the request`);
  }
  if (response.stop_reason === 'max_tokens') {
    throw new AiResponseError(`${options.flow}: the answer was cut off at max_tokens`);
  }
  return response;
}

/** One request, one validated object back. */
export async function generateStructured<Schema extends z.ZodType>(
  options: RunOptions & { schema: Schema }
): Promise<z.infer<Schema>> {
  const { schema, ...rest } = options;
  const response = await run(rest, schema);
  const parsed = response.parsed_output;
  if (parsed === null || parsed === undefined) {
    throw new AiResponseError(`${options.flow}: the model returned no structured output`);
  }
  return parsed as z.infer<Schema>;
}

/** One request, plain text back. Used for chat answers, which need no schema. */
export async function generateText(options: RunOptions): Promise<string> {
  const response = await run(options, undefined);
  const text = response.content
    .map((block) => (block.type === 'text' ? block.text : ''))
    .join('')
    .trim();
  if (!text) {
    throw new AiResponseError(`${options.flow}: the model returned no text`);
  }
  return text;
}
