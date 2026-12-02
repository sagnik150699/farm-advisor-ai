'use server';

import { generateCropRecommendations, type GenerateCropRecommendationsInput } from '@/ai/flows/generate-crop-recommendations';
import { identifyPestOrDisease, type IdentifyPestOrDiseaseInput } from '@/ai/flows/identify-pests-and-diseases';
import { getLocationDetails, type GetLocationDetailsInput } from '@/ai/flows/get-location-details';
import { getWeatherReport, type GetWeatherReportInput } from '@/ai/flows/get-weather-report';
import { getMarketPrices, type GetMarketPricesInput } from '@/ai/flows/get-market-prices';
import { guessSoilType, type GuessSoilTypeInput } from '@/ai/flows/guess-soil-type';
import { followUpRemedyQuestion, type FollowUpRemedyQuestionInput } from '@/ai/flows/follow-up-remedy-question';
import { followUpCropQuestion, type FollowUpCropQuestionInput } from '@/ai/flows/follow-up-crop-question';
import { generateCompleteRecommendations, type GenerateCompleteRecommendationsInput } from '@/ai/flows/generate-complete-recommendations';
import { isProduction, keepAlive, readEnv } from '@/lib/cf-env';
import { GuardError, guardError, type ActionErrorCode } from '@/lib/errors';
import { finishPaidCall, startPaidCall, takeDailyQuota, type QuotaBucket } from '@/lib/guard-store';
import {
  HUMAN_PASS_COOKIE,
  HUMAN_PASS_TTL_SECONDS,
  humanCheckEnforced,
  isPassValid,
  issuePass,
  subjectFor,
  verifyTurnstileToken,
} from '@/lib/human-pass';
import { getAiLanguageInstruction } from '@/lib/i18n';
import { isRateLimited } from '@/lib/rate-limit';
import { getRequestContext } from '@/lib/request-context';
import { cachedShared, HOUR, MINUTE } from '@/lib/server-cache';

type ActionResult<TOutput> =
  | { success: true; data: TOutput; error?: never; code?: never }
  | { success: false; error: string; code?: ActionErrorCode; data?: never };

/** Feature calls one address may make per minute, per Worker instance. */
const DEFAULT_BURST_PER_MINUTE = 30;

function burstPerMinute(): number {
  const configured = Number(readEnv('BURST_LIMIT_PER_MINUTE'));
  return Number.isInteger(configured) && configured > 0 ? configured : DEFAULT_BURST_PER_MINUTE;
}

/** A visitor who passed the gate. Null only outside a request (unit tests). */
type Admission = { subject: string } | null;

/**
 * The gate every feature passes before any model call: a burst limit, then
 * the human pass. In production a request the gate cannot identify is refused.
 */
async function admit(): Promise<Admission> {
  const context = await getRequestContext();
  if (!context) {
    if (isProduction) throw guardError('unavailable');
    return null;
  }

  // Limits are counted per visitor: one address, or the /64 of an IPv6 one.
  if (isRateLimited(context.scope, burstPerMinute())) throw guardError('rate_limited');

  const subject = await subjectFor(context.scope);
  if (humanCheckEnforced()) {
    const passed = await isPassValid(context.getCookie(HUMAN_PASS_COOKIE), subject);
    if (!passed) throw guardError('human_check_required');
  }
  return { subject };
}

/** Counts one use of a feature against the visitor's daily allowance. */
async function spend(admission: Admission, bucket: QuotaBucket): Promise<void> {
  if (admission) await takeDailyQuota(bucket, admission.subject);
}

/**
 * One call to the dearer models: the daily allowance first, then the call,
 * marked while it runs so that calls a visitor starts and abandons are counted.
 */
async function paidCall<TOutput>(
  admission: Admission,
  bucket: 'vision' | 'advice',
  call: () => Promise<TOutput>
): Promise<TOutput> {
  await spend(admission, bucket);
  if (!admission) return call();

  const startedOn = await startPaidCall(admission.subject);
  try {
    return await call();
  } finally {
    await finishPaidCall(admission.subject, startedOn);
  }
}

async function handleAction<TOutput>(
  name: string,
  run: (admission: Admission) => Promise<TOutput>,
  errorMessage: string
): Promise<ActionResult<TOutput>> {
  const work = (async (): Promise<ActionResult<TOutput>> => {
    try {
      const admission = await admit();
      return { success: true, data: await run(admission) };
    } catch (error) {
      if (error instanceof GuardError) {
        return { success: false, error: error.message, code: error.code };
      }
      // Log the error's own text only. Inputs can hold a farmer's photo or words.
      console.error(
        `Error in action ${name}:`,
        error instanceof Error ? `${error.name}: ${error.message}` : 'unknown error'
      );
      return { success: false, error: errorMessage };
    }
  })();
  // A call that has started is paid for: let it finish and be written to the
  // budget even if the visitor closes the page meanwhile.
  keepAlive(work);
  return work;
}

// Never throws, whatever a caller sends: an action must always return a result.
function withAiLanguage<TInput extends { language: string }>(input: TInput): TInput {
  const language = typeof input?.language === 'string' ? input.language : '';
  return {
    ...input,
    language: getAiLanguageInstruction(language),
  };
}

/**
 * Exchanges a Turnstile token for the human pass cookie. Called by the
 * browser once before the first feature, and again when the pass runs out.
 */
export async function verifyHuman(
  token: string
): Promise<{ ok: true; expiresAt: number } | { ok: false }> {
  try {
    const context = await getRequestContext();
    if (!context) return { ok: false };

    if (!humanCheckEnforced()) {
      return { ok: true, expiresAt: Date.now() + HUMAN_PASS_TTL_SECONDS * 1000 };
    }
    if (isRateLimited(`verify:${context.scope}`, 10)) return { ok: false };
    if (!(await verifyTurnstileToken(token, context.ip))) return { ok: false };

    const pass = await issuePass(await subjectFor(context.scope));
    context.setCookie(HUMAN_PASS_COOKIE, pass.value, HUMAN_PASS_TTL_SECONDS);
    return { ok: true, expiresAt: pass.expiresAt };
  } catch (error) {
    console.error(
      'Error in action verifyHuman:',
      error instanceof Error ? `${error.name}: ${error.message}` : 'unknown error'
    );
    return { ok: false };
  }
}

export async function handleCropRecommendation(input: GenerateCropRecommendationsInput) {
    const aiInput = withAiLanguage(input);
    return handleAction(
        'handleCropRecommendation',
        (admission) => paidCall(admission, 'advice', () => generateCropRecommendations(aiInput)),
        'Failed to get crop recommendations. Please check your connection or try again later.'
    );
}

export async function handlePestIdentification(input: IdentifyPestOrDiseaseInput) {
    const aiInput = withAiLanguage(input);
    return handleAction(
        'handlePestIdentification',
        (admission) => paidCall(admission, 'vision', () => identifyPestOrDisease(aiInput)),
        'Failed to identify pest or disease. The AI may be unavailable, or the image may be invalid.'
    );
}

/** A coordinate rounded to two decimals (about 1 km), or null if it is not a valid one. */
function coordinate(value: unknown, limit: number): number | null {
    if (typeof value !== 'number' || !Number.isFinite(value) || Math.abs(value) > limit) return null;
    return Math.round(value * 100) / 100;
}

export async function handleLocationDetails(input: GetLocationDetailsInput) {
    return handleAction(
        'handleLocationDetails',
        async (admission) => {
            // About 1 km is plenty to name a town and its climate. Nothing
            // more exact is sent to the model or stored.
            const latitude = coordinate(input?.latitude, 90);
            const longitude = coordinate(input?.longitude, 180);
            if (latitude === null || longitude === null) throw new Error('invalid coordinates');
            const spot = `${latitude.toFixed(2)}:${longitude.toFixed(2)}`;
            const place = typeof input.place === 'string' ? input.place.trim().slice(0, 200) : '';

            if (!place) {
                // The map lookup in the browser failed: the model names the place too.
                return cachedShared(`location:${spot}`, 24 * HOUR, async () => {
                    await spend(admission, 'lookup');
                    return getLocationDetails({ latitude, longitude });
                });
            }

            // The browser named the place, so only the climate type is looked
            // up. The answer is stored under that exact name: a name one
            // visitor sends never reaches another visitor.
            const climate = await cachedShared(`climate:${spot}:${place.toLowerCase()}`, 7 * 24 * HOUR, async () => {
                await spend(admission, 'lookup');
                const details = await getLocationDetails({ latitude, longitude, place });
                return { weatherPatterns: details.weatherPatterns };
            });
            return { location: place, weatherPatterns: climate.weatherPatterns };
        },
        'Failed to get location details. Please try again.'
    );
}

export async function handleGetWeatherReport(input: GetWeatherReportInput) {
    const aiInput = withAiLanguage(input);
    return handleAction(
        'handleGetWeatherReport',
        async (admission) => {
            const key = `weather:${String(aiInput.location).trim().toLowerCase().slice(0, 200)}:${aiInput.language}`;
            return cachedShared(key, 30 * MINUTE, async () => {
                await spend(admission, 'lookup');
                return getWeatherReport(aiInput);
            });
        },
        'Failed to get weather report. Please check the location and try again.'
    );
}

export async function handleGetMarketPrices(input: GetMarketPricesInput) {
    const aiInput = withAiLanguage(input);
    return handleAction(
        'handleGetMarketPrices',
        async (admission) => {
            const key = `prices:${String(aiInput.location).trim().toLowerCase().slice(0, 200)}:${aiInput.language}`;
            return cachedShared(key, 3 * HOUR, async () => {
                await spend(admission, 'lookup');
                return getMarketPrices(aiInput);
            });
        },
        'Failed to get market prices. Please check the location and try again.'
    );
}

export async function handleGuessSoilType(input: GuessSoilTypeInput) {
    return handleAction(
        'handleGuessSoilType',
        async (admission) => {
            const key = `soil:${String(input.location).trim().toLowerCase().slice(0, 200)}`;
            return cachedShared(key, 24 * HOUR, async () => {
                await spend(admission, 'lookup');
                return guessSoilType(input);
            });
        },
        'Failed to guess soil type. Please select one manually.'
    );
}

export async function handleFollowUpRemedyQuestion(input: FollowUpRemedyQuestionInput) {
    const aiInput = withAiLanguage(input);
    return handleAction(
        'handleFollowUpRemedyQuestion',
        (admission) => paidCall(admission, 'advice', () => followUpRemedyQuestion(aiInput)),
        'Failed to get a follow-up answer. The AI may be temporarily unavailable.'
    );
}

export async function handleFollowUpCropQuestion(input: FollowUpCropQuestionInput) {
    const aiInput = withAiLanguage(input);
    return handleAction(
        'handleFollowUpCropQuestion',
        (admission) => paidCall(admission, 'advice', () => followUpCropQuestion(aiInput)),
        'Failed to get a follow-up answer. The AI may be temporarily unavailable.'
    );
}

export async function handleCompleteRecommendation(input: GenerateCompleteRecommendationsInput) {
    const aiInput = withAiLanguage(input);
    return handleAction(
        'handleCompleteRecommendation',
        (admission) => paidCall(admission, 'vision', () => generateCompleteRecommendations(aiInput)),
        'Failed to get complete recommendations. The AI may be unavailable or the uploaded file may be invalid.'
    );
}
