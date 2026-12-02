import * as actions from '@/lib/actions';
import { ensureHumanPass, invalidateHumanPass } from '@/lib/turnstile-client';

/**
 * What components call instead of the server actions directly. Each wrapper
 * makes sure the visitor holds a human pass first, retries once if the server
 * says the pass has run out, and turns a network failure into an ordinary
 * error result so a spinner can never hang on a rejected promise.
 */

type Failure = { success: false; error: string; code?: string; data?: never };

const HUMAN_CHECK_FAILED =
  'We could not confirm you are human. Please check your connection and try again.';
const NETWORK_FAILED = 'Could not reach the server. Please check your connection and try again.';

function guarded<TInput, TResult extends { success: boolean; code?: string }>(
  action: (input: TInput) => Promise<TResult>
): (input: TInput) => Promise<TResult | Failure> {
  return async (input) => {
    try {
      if (!(await ensureHumanPass())) {
        return { success: false, error: HUMAN_CHECK_FAILED, code: 'human_check_required' };
      }

      let result = await action(input);
      if (!result.success && result.code === 'human_check_required') {
        invalidateHumanPass();
        if (await ensureHumanPass()) result = await action(input);
      }
      return result;
    } catch {
      return { success: false, error: NETWORK_FAILED };
    }
  };
}

export const handleCropRecommendation = guarded(actions.handleCropRecommendation);
export const handlePestIdentification = guarded(actions.handlePestIdentification);
export const handleLocationDetails = guarded(actions.handleLocationDetails);
export const handleGetWeatherReport = guarded(actions.handleGetWeatherReport);
export const handleGetMarketPrices = guarded(actions.handleGetMarketPrices);
export const handleGuessSoilType = guarded(actions.handleGuessSoilType);
export const handleFollowUpRemedyQuestion = guarded(actions.handleFollowUpRemedyQuestion);
export const handleFollowUpCropQuestion = guarded(actions.handleFollowUpCropQuestion);
export const handleCompleteRecommendation = guarded(actions.handleCompleteRecommendation);
