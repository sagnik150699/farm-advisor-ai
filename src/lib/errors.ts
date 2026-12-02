/**
 * Errors the server actions translate into a friendly message. Anything else
 * a flow throws becomes that action's generic "failed" message, so provider
 * details never reach the browser.
 */

export type ActionErrorCode =
  | 'rate_limited'
  | 'human_check_required'
  | 'daily_limit'
  | 'monthly_budget'
  | 'input_too_large'
  | 'unavailable';

export class GuardError extends Error {
  readonly code: ActionErrorCode;

  constructor(code: ActionErrorCode, message: string) {
    super(message);
    this.name = 'GuardError';
    this.code = code;
  }
}

export const GUARD_MESSAGES: Record<ActionErrorCode, string> = {
  rate_limited: 'Too many requests. Please wait a minute and try again.',
  human_check_required: 'Please complete the quick human check, then try again.',
  daily_limit: "You have reached today's limit for this feature. Please come back tomorrow.",
  monthly_budget:
    'The AI advisor has used up its allowance for this month. It will be back at the start of next month.',
  input_too_large:
    'This file is too large for the AI to read. Please upload a smaller photo, or only the pages with the test results.',
  unavailable: 'The advisor is temporarily unavailable. Please try again in a few minutes.',
};

export function guardError(code: ActionErrorCode): GuardError {
  return new GuardError(code, GUARD_MESSAGES[code]);
}

/** The model declined the request (a safety classifier), or returned nothing usable. */
export class AiResponseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AiResponseError';
  }
}
