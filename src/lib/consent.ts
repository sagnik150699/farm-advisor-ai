/**
 * The visitor's answer to the cookie notice. Analytics is the only optional
 * tracking on the site, so there is one choice: granted or denied.
 * No answer yet means "not granted": nothing optional loads before a choice.
 */

export type ConsentChoice = 'granted' | 'denied';

const STORAGE_KEY = 'analytics-consent';
const CHANGE_EVENT = 'analytics-consent-change';
const OPEN_SETTINGS_EVENT = 'open-cookie-settings';

/** Holds the choice for this page when the browser blocks storage (private mode). */
let memoryChoice: ConsentChoice | null = null;

export function readConsent(): ConsentChoice | null {
  if (typeof window === 'undefined') return null;
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === 'granted' || stored === 'denied') return stored;
  } catch {
    // Storage blocked: fall through to the in-memory choice.
  }
  return memoryChoice;
}

export function writeConsent(choice: ConsentChoice): void {
  memoryChoice = choice;
  try {
    window.localStorage.setItem(STORAGE_KEY, choice);
  } catch {
    // Storage blocked: the choice still holds for this page.
  }
  window.dispatchEvent(new CustomEvent<ConsentChoice>(CHANGE_EVENT, { detail: choice }));
}

export function onConsentChange(listener: (choice: ConsentChoice) => void): () => void {
  const handler = (event: Event) => listener((event as CustomEvent<ConsentChoice>).detail);
  window.addEventListener(CHANGE_EVENT, handler);
  return () => window.removeEventListener(CHANGE_EVENT, handler);
}

/** Reopens the cookie notice, e.g. from the footer's "Cookie settings" link. */
export function openCookieSettings(): void {
  window.dispatchEvent(new Event(OPEN_SETTINGS_EVENT));
}

export function onOpenCookieSettings(listener: () => void): () => void {
  window.addEventListener(OPEN_SETTINGS_EVENT, listener);
  return () => window.removeEventListener(OPEN_SETTINGS_EVENT, listener);
}
