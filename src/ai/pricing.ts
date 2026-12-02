/**
 * Claude prices in USD per million tokens, read from
 * https://platform.claude.com/docs/en/about-claude/pricing on 2026-12-02.
 *
 * The monthly budget guard prices every call with this table. Update it when
 * Anthropic changes a price or a model here is replaced, or the in-app cap
 * drifts away from the real bill.
 *
 * Handy identity: tokens x (USD per million tokens) = micro-USD, so all the
 * arithmetic below stays in whole micro-dollars.
 */

export type Price = {
  input: number;
  output: number;
  cacheWrite: number;
  cacheRead: number;
};

const PRICES: Record<string, Price> = {
  'claude-opus-5-5': { input: 4, output: 20, cacheWrite: 5, cacheRead: 0.2 },
  'claude-sonnet-5-5': { input: 2, output: 10, cacheWrite: 2.5, cacheRead: 0.1 },
  'claude-haiku-5-5': { input: 0.1, output: 0.5, cacheWrite: 0.125, cacheRead: 0.01 },
  // Models a refusal fallback can hand the request to.
  'claude-opus-5': { input: 5, output: 25, cacheWrite: 6.25, cacheRead: 0.5 },
  'claude-opus-4-8': { input: 5, output: 25, cacheWrite: 6.25, cacheRead: 0.5 },
  'claude-sonnet-5': { input: 2, output: 10, cacheWrite: 2.5, cacheRead: 0.2 },
};

/** Claude Haiku 5.5 switches to this rate card when the prompt passes 100,000 tokens. */
const HAIKU_LONG_PROMPT: Price = { input: 0.5, output: 2.5, cacheWrite: 0.625, cacheRead: 0.05 };
const HAIKU_LONG_PROMPT_THRESHOLD = 100_000;

/** Used for any model id this table does not know: never under-count. */
const HIGHEST: Price = { input: 5, output: 25, cacheWrite: 6.25, cacheRead: 0.5 };

export type TokenUsage = {
  input_tokens?: number | null;
  output_tokens?: number | null;
  cache_creation_input_tokens?: number | null;
  cache_read_input_tokens?: number | null;
};

export function priceFor(model: string, promptTokens = 0): Price {
  if (model === 'claude-haiku-5-5' && promptTokens > HAIKU_LONG_PROMPT_THRESHOLD) {
    return HAIKU_LONG_PROMPT;
  }
  return PRICES[model] ?? HIGHEST;
}

/** The dearer of two rate cards, field by field. */
export function maxPrice(a: Price, b: Price): Price {
  return {
    input: Math.max(a.input, b.input),
    output: Math.max(a.output, b.output),
    cacheWrite: Math.max(a.cacheWrite, b.cacheWrite),
    cacheRead: Math.max(a.cacheRead, b.cacheRead),
  };
}

export function costMicroUsd(usage: TokenUsage, price: Price): number {
  const input = usage.input_tokens ?? 0;
  const output = usage.output_tokens ?? 0;
  const cacheWrite = usage.cache_creation_input_tokens ?? 0;
  const cacheRead = usage.cache_read_input_tokens ?? 0;
  return Math.ceil(
    input * price.input +
      output * price.output +
      cacheWrite * price.cacheWrite +
      cacheRead * price.cacheRead
  );
}

/**
 * Cost of one API response. When a refusal fallback ran, `usage.iterations`
 * lists every attempt; each is priced at the dearer of the requested and the
 * serving model, so the guard can only over-count, never under-count.
 */
export function responseCostMicroUsd(
  requestedModel: string,
  servedModel: string,
  usage: TokenUsage & { iterations?: unknown }
): number {
  const promptTokens =
    (usage.input_tokens ?? 0) +
    (usage.cache_creation_input_tokens ?? 0) +
    (usage.cache_read_input_tokens ?? 0);
  const price = maxPrice(priceFor(requestedModel, promptTokens), priceFor(servedModel, promptTokens));

  const topLevel = costMicroUsd(usage, price);
  if (!Array.isArray(usage.iterations) || usage.iterations.length === 0) {
    return topLevel;
  }

  let perAttempt = 0;
  for (const entry of usage.iterations) {
    if (entry && typeof entry === 'object') {
      perAttempt += costMicroUsd(entry as TokenUsage, price);
    }
  }
  return Math.max(topLevel, perAttempt);
}

/**
 * Worst-case cost of a call that has not been made yet. Every attempt the API
 * may bill for one request (the requested model, then a refusal fallback) is
 * counted as the whole prompt plus the full output budget at the dearest rate.
 */
export function reservationMicroUsd(
  models: readonly string[],
  estimatedInputTokens: number,
  maxOutputTokens: number,
  attempts = 1
): number {
  const price = models
    .map((model) => priceFor(model, estimatedInputTokens))
    .reduce((dearest, next) => maxPrice(dearest, next));
  const oneAttempt = estimatedInputTokens * price.input + maxOutputTokens * price.output;
  return Math.ceil(Math.max(1, attempts) * oneAttempt);
}
