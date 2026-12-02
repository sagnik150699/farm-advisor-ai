import { readConsent, type ConsentChoice } from '@/lib/consent';
import { GA_MEASUREMENT_ID } from '@/lib/site';

type AnalyticsPrimitive = string | number | boolean | null | undefined;
type AnalyticsParams = Record<string, AnalyticsPrimitive>;

type Gtag = (...args: unknown[]) => void;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
  }
}

let started = false;

/** Google's own off switch: while this flag is true, gtag.js sends nothing. */
function setDisabled(disabled: boolean): void {
  (window as unknown as Record<string, boolean>)[`ga-disable-${GA_MEASUREMENT_ID}`] = disabled;
}

/**
 * Starts Google Analytics 4 with the plain gtag.js snippet. Only ever runs
 * after the visitor accepted analytics in the cookie notice.
 */
function start(): boolean {
  if (typeof window === 'undefined' || !GA_MEASUREMENT_ID) {
    return false;
  }
  if (readConsent() !== 'granted') {
    return false;
  }
  if (started) {
    return true;
  }
  started = true;

  window.dataLayer = window.dataLayer ?? [];
  // gtag.js only understands the `arguments` object itself, not a copied array.
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer?.push(arguments);
  };
  window.gtag('js', new Date());
  // Keep the analytics cookies on this hostname only, not the whole parent domain.
  window.gtag('config', GA_MEASUREMENT_ID, {
    cookie_domain: window.location.hostname,
    debug_mode: process.env.NODE_ENV !== 'production',
  });

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_MEASUREMENT_ID)}`;
  document.head.appendChild(script);
  return true;
}

function clearAnalyticsCookies(): void {
  for (const part of document.cookie.split(';')) {
    const name = part.split('=')[0].trim();
    if (name === '_ga' || name.startsWith('_ga_')) {
      document.cookie = `${name}=; Max-Age=0; path=/`;
      document.cookie = `${name}=; Max-Age=0; path=/; domain=${window.location.hostname}`;
    }
  }
}

/**
 * Applies the visitor's cookie choice. Accepting starts analytics; rejecting
 * (or having made no choice) keeps it off, and switches it off and removes its
 * cookies if it had been running.
 */
export function applyAnalyticsConsent(choice: ConsentChoice | null): void {
  if (typeof window === 'undefined' || !GA_MEASUREMENT_ID) {
    return;
  }
  try {
    if (choice === 'granted') {
      setDisabled(false);
      start();
    } else {
      setDisabled(true);
      clearAnalyticsCookies();
    }
  } catch {
    // Analytics must never break the page.
  }
}

function sanitizeParamKey(key: string) {
  return key.replace(/[^a-zA-Z0-9_]/g, '_').slice(0, 40) || 'param';
}

function sanitizeParamValue(value: AnalyticsPrimitive) {
  if (typeof value === 'string') {
    const normalized = value.trim();
    return normalized ? normalized.slice(0, 100) : undefined;
  }

  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : undefined;
  }

  if (typeof value === 'boolean') {
    return value ? 'true' : 'false';
  }

  return undefined;
}

function buildAnalyticsParams(params: AnalyticsParams = {}) {
  const sanitized: Record<string, string | number> = {};

  for (const [key, value] of Object.entries(params)) {
    const normalizedValue = sanitizeParamValue(value);
    if (normalizedValue !== undefined) {
      sanitized[sanitizeParamKey(key)] = normalizedValue;
    }
  }

  return sanitized;
}

export async function trackAnalyticsEvent(eventName: string, params: AnalyticsParams = {}) {
  try {
    if (!start() || !window.gtag) {
      return false;
    }
    window.gtag('event', eventName, buildAnalyticsParams(params));
    return true;
  } catch {
    return false;
  }
}

export async function setAnalyticsUserProperties(properties: AnalyticsParams = {}) {
  try {
    if (!start() || !window.gtag) {
      return false;
    }
    window.gtag('set', 'user_properties', buildAnalyticsParams(properties));
    return true;
  } catch {
    return false;
  }
}

export function getFileAnalyticsDetails(file: File) {
  const extension = file.name.includes('.')
    ? file.name.split('.').pop()?.toLowerCase()
    : undefined;

  return {
    file_ext: extension || 'unknown',
    file_type: file.type || 'unknown',
    size_kb: Math.round(file.size / 1024),
  };
}
