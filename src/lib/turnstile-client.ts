import { verifyHuman } from '@/lib/actions';
import { TURNSTILE_SITE_KEY } from '@/lib/site';

/**
 * Browser half of the human check. Nothing here runs on page load: the
 * Turnstile script is fetched the first time a feature is used, so crawlers
 * and readers get the plain page and only feature use is checked.
 *
 * `ensureHumanPass()` resolves true once the server has issued the pass
 * cookie. The cookie is HttpOnly, so its expiry is remembered here (in
 * sessionStorage) purely to avoid asking for a new challenge too early; the
 * server is still the one that decides.
 */

type TurnstileWidgetId = string;

type TurnstileApi = {
  render: (
    container: HTMLElement,
    options: {
      sitekey: string;
      action: string;
      execution: 'render' | 'execute';
      appearance: 'always' | 'execute' | 'interaction-only';
      callback: (token: string) => void;
      'error-callback': (code?: string) => boolean | void;
      'expired-callback': () => void;
      'timeout-callback': () => void;
    }
  ) => TurnstileWidgetId;
  execute: (widgetId: TurnstileWidgetId) => void;
  reset: (widgetId: TurnstileWidgetId) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SCRIPT_URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
const ACTION = 'human_pass';
const STORAGE_KEY = 'human-pass-expires-at';
/** Ask for a fresh pass a little before the server would reject the old one. */
const EXPIRY_MARGIN_MS = 60_000;
const CHALLENGE_TIMEOUT_MS = 120_000;

let scriptPromise: Promise<TurnstileApi> | null = null;
let widgetId: TurnstileWidgetId | null = null;
let pending: { resolve: (token: string) => void; reject: (reason: Error) => void } | null = null;
let passPromise: Promise<boolean> | null = null;
let passExpiresAt = 0;

function readStoredExpiry(): number {
  try {
    return Number(window.sessionStorage.getItem(STORAGE_KEY)) || 0;
  } catch {
    return 0;
  }
}

function storeExpiry(expiresAt: number): void {
  passExpiresAt = expiresAt;
  try {
    if (expiresAt > 0) window.sessionStorage.setItem(STORAGE_KEY, String(expiresAt));
    else window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage blocked (private mode): the in-memory value still works for this page.
  }
}

function loadScript(): Promise<TurnstileApi> {
  if (!scriptPromise) {
    scriptPromise = new Promise<TurnstileApi>((resolve, reject) => {
      if (window.turnstile) {
        resolve(window.turnstile);
        return;
      }
      const script = document.createElement('script');
      script.src = SCRIPT_URL;
      script.async = true;
      script.defer = true;
      script.onload = () => {
        if (window.turnstile) resolve(window.turnstile);
        else reject(new Error('Turnstile did not initialise'));
      };
      script.onerror = () => reject(new Error('Turnstile script failed to load'));
      document.head.appendChild(script);
    }).catch((error) => {
      scriptPromise = null;
      throw error;
    });
  }
  return scriptPromise;
}

function settle(error: Error | null, token?: string): void {
  const waiting = pending;
  pending = null;
  if (!waiting) return;
  if (error || !token) waiting.reject(error ?? new Error('No Turnstile token'));
  else waiting.resolve(token);
}

function getContainer(): HTMLElement {
  const existing = document.getElementById('human-check');
  if (existing) return existing;
  // The widget stays invisible unless Cloudflare needs the visitor to tick a
  // box; then it appears here, above the page, without moving the layout.
  const container = document.createElement('div');
  container.id = 'human-check';
  container.style.cssText =
    'position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:2147483000;max-width:calc(100vw - 16px);';
  document.body.appendChild(container);
  return container;
}

async function requestToken(): Promise<string> {
  const turnstile = await loadScript();

  if (widgetId === null) {
    widgetId = turnstile.render(getContainer(), {
      sitekey: TURNSTILE_SITE_KEY,
      action: ACTION,
      execution: 'execute',
      appearance: 'interaction-only',
      callback: (token) => settle(null, token),
      'error-callback': (code) => {
        settle(new Error(`Turnstile error ${code ?? ''}`.trim()));
        return true;
      },
      'expired-callback': () => settle(new Error('Turnstile token expired')),
      'timeout-callback': () => settle(new Error('Turnstile challenge timed out')),
    });
  } else {
    // Tokens are single-use: clear the last one before asking again.
    turnstile.reset(widgetId);
  }

  const id = widgetId;
  return new Promise<string>((resolve, reject) => {
    const timer = window.setTimeout(
      () => settle(new Error('Turnstile challenge timed out')),
      CHALLENGE_TIMEOUT_MS
    );
    pending = {
      resolve: (token) => {
        window.clearTimeout(timer);
        resolve(token);
      },
      reject: (reason) => {
        window.clearTimeout(timer);
        reject(reason);
      },
    };
    turnstile.execute(id);
  });
}

/** Forget the remembered pass, e.g. after the server said it is no longer valid. */
export function invalidateHumanPass(): void {
  storeExpiry(0);
}

/**
 * Makes sure this visitor holds a human pass, running the Turnstile check if
 * needed. Concurrent callers share one check.
 */
export function ensureHumanPass(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  // No site key means the check is not configured (local dev); the server
  // applies the same rule and refuses in production instead of skipping.
  if (!TURNSTILE_SITE_KEY) return Promise.resolve(true);

  if (passExpiresAt === 0) passExpiresAt = readStoredExpiry();
  if (passExpiresAt - EXPIRY_MARGIN_MS > Date.now()) return Promise.resolve(true);

  if (!passPromise) {
    passPromise = (async () => {
      try {
        const token = await requestToken();
        const result = await verifyHuman(token);
        if (!result.ok) {
          storeExpiry(0);
          return false;
        }
        storeExpiry(result.expiresAt);
        return true;
      } catch {
        storeExpiry(0);
        return false;
      } finally {
        passPromise = null;
      }
    })();
  }
  return passPromise;
}
