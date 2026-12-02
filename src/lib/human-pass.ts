import 'server-only';

import { addressScope } from '@/lib/address';
import { isProduction, readEnv } from '@/lib/cf-env';
import { guardError } from '@/lib/errors';
import { SITE_ID } from '@/lib/site';

/**
 * Bot check for the features (never for page views, so crawlers read every
 * page freely).
 *
 * A visitor solves one Cloudflare Turnstile challenge; the server verifies the
 * token with Cloudflare and hands back a short-lived signed cookie, the "human
 * pass". Every feature action requires that pass. Turnstile tokens are
 * single-use, so the pass is what lets a farmer use several features without
 * being challenged again each time.
 */

export const HUMAN_PASS_COOKIE = '__Host-human_pass';
export const HUMAN_PASS_TTL_SECONDS = 2 * 60 * 60;

/** The action name the widget is rendered with; siteverify must echo it back. */
export const TURNSTILE_ACTION = 'human_pass';

const SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const MAX_TOKEN_LENGTH = 2048;

/** A pass that claims to last longer than one this server issues (plus clock drift) is refused. */
const CLOCK_DRIFT_SECONDS = 5 * 60;

/** What the signature covers. The site name keeps a pass from being used on the sister site. */
function signedText(expiresAtSeconds: number, subject: string) {
  return new TextEncoder().encode(`${SITE_ID}.${expiresAtSeconds}.${subject}`);
}

const encoder = new TextEncoder();

function toHex(bytes: ArrayBuffer): string {
  return Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function toBase64Url(bytes: ArrayBuffer): string {
  let binary = '';
  for (const byte of new Uint8Array(bytes)) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(text: string): Uint8Array<ArrayBuffer> | null {
  if (!/^[A-Za-z0-9_-]+$/.test(text)) return null;
  try {
    const binary = atob(text.replace(/-/g, '+').replace(/_/g, '/'));
    const bytes = new Uint8Array(new ArrayBuffer(binary.length));
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    return bytes;
  } catch {
    return null;
  }
}

function hmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
}

/**
 * Whether features must show a human pass. Without the two secrets the check
 * is off in local dev and tests; in production that is a misconfiguration and
 * the features stay shut rather than open.
 */
export function humanCheckEnforced(): boolean {
  const configured = Boolean(readEnv('TURNSTILE_SECRET_KEY') && readEnv('HUMAN_PASS_SECRET'));
  if (!configured && isProduction) {
    console.error('TURNSTILE_SECRET_KEY or HUMAN_PASS_SECRET is missing on this Worker.');
    throw guardError('unavailable');
  }
  return configured;
}

/**
 * A stable stand-in for the visitor in the quota table and the pass, so raw
 * IP addresses are never stored. Salted with a server secret. Every address
 * of one IPv6 /64 gives the same subject: see `addressScope`.
 */
export async function subjectFor(ip: string): Promise<string> {
  const salt = readEnv('HUMAN_PASS_SECRET') ?? 'local-dev';
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(`${salt}|${addressScope(ip)}`));
  return toHex(digest).slice(0, 32);
}

export async function issuePass(
  subject: string,
  now: number = Date.now()
): Promise<{ value: string; expiresAt: number }> {
  const secret = readEnv('HUMAN_PASS_SECRET');
  if (!secret) throw guardError('unavailable');

  const expiresAtSeconds = Math.floor(now / 1000) + HUMAN_PASS_TTL_SECONDS;
  const signature = await crypto.subtle.sign(
    'HMAC',
    await hmacKey(secret),
    signedText(expiresAtSeconds, subject)
  );
  return {
    value: `${expiresAtSeconds}.${toBase64Url(signature)}`,
    expiresAt: expiresAtSeconds * 1000,
  };
}

/** True when the cookie is an unexpired pass this server signed for this visitor. */
export async function isPassValid(
  cookieValue: string | undefined,
  subject: string,
  now: number = Date.now()
): Promise<boolean> {
  const secret = readEnv('HUMAN_PASS_SECRET');
  if (!secret || !cookieValue || cookieValue.length > 200) return false;

  const separator = cookieValue.indexOf('.');
  if (separator <= 0) return false;
  const expiresText = cookieValue.slice(0, separator);
  if (!/^\d{9,12}$/.test(expiresText)) return false;
  const expiresAtSeconds = Number(expiresText);
  if (expiresAtSeconds * 1000 <= now) return false;
  if (expiresAtSeconds > Math.floor(now / 1000) + HUMAN_PASS_TTL_SECONDS + CLOCK_DRIFT_SECONDS) return false;

  const signature = fromBase64Url(cookieValue.slice(separator + 1));
  if (!signature) return false;

  // subtle.verify compares in constant time.
  return crypto.subtle.verify(
    'HMAC',
    await hmacKey(secret),
    signature,
    signedText(expiresAtSeconds, subject)
  );
}

function expectedHostnames(): Set<string> {
  return new Set(
    (readEnv('TURNSTILE_HOSTNAMES') ?? '')
      .split(',')
      .map((hostname) => hostname.trim().toLowerCase())
      .filter(Boolean)
  );
}

/**
 * Canonical Turnstile siteverify. Fails closed: a network error, a bad
 * answer, the wrong action or a hostname this deployment does not serve all
 * count as "not verified".
 */
export async function verifyTurnstileToken(token: unknown, ip: string): Promise<boolean> {
  const secret = readEnv('TURNSTILE_SECRET_KEY');
  const hostnames = expectedHostnames();
  if (
    !secret ||
    hostnames.size === 0 ||
    typeof token !== 'string' ||
    token.length === 0 ||
    token.length > MAX_TOKEN_LENGTH
  ) {
    return false;
  }

  try {
    const body = new URLSearchParams({ secret, response: token });
    if (ip && ip !== 'unknown') body.set('remoteip', ip);

    const response = await fetch(SITEVERIFY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) return false;

    const result = (await response.json()) as {
      success?: unknown;
      action?: unknown;
      hostname?: unknown;
    };
    return (
      result.success === true &&
      result.action === TURNSTILE_ACTION &&
      typeof result.hostname === 'string' &&
      hostnames.has(result.hostname.toLowerCase())
    );
  } catch {
    return false;
  }
}
