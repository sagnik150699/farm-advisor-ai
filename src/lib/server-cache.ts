import 'server-only';

import { readLookupCache, writeLookupCache } from '@/lib/guard-store';
import { SITE_ID } from '@/lib/site';

// TTL cache for server actions whose answers change slowly (weather, market
// prices, soil type, place names).
//
// Two layers: a small in-memory map for this Worker instance, and the shared
// D1 table behind it. Worker instances are short-lived and there are many of
// them, so the shared layer is what actually saves model calls.

type CacheEntry<T> = { value: T; expiresAt: number };

const store = new Map<string, CacheEntry<unknown>>();
const MAX_ENTRIES = 500;

export const MINUTE = 60 * 1000;
export const HOUR = 60 * MINUTE;

/**
 * Raise this when a cached lookup changes shape (a new soil type, a renamed
 * field): every answer stored under the old number is then ignored.
 */
const CACHE_VERSION = 2;

/**
 * The key an answer is stored under. The sister sites share the store but not
 * the shape of their answers, so each site reads only what it wrote itself.
 */
export function storedKey(key: string): string {
  return `${SITE_ID}:v${CACHE_VERSION}:${key}`;
}

/** In-memory layer only. */
export async function cached<T>(key: string, ttlMs: number, fetcher: () => Promise<T>): Promise<T> {
  const entry = store.get(key) as CacheEntry<T> | undefined;
  if (entry && entry.expiresAt > Date.now()) {
    return entry.value;
  }
  const value = await fetcher();
  if (store.size >= MAX_ENTRIES) {
    const oldest = store.keys().next().value;
    if (oldest !== undefined) store.delete(oldest);
  }
  store.set(key, { value, expiresAt: Date.now() + ttlMs });
  return value;
}

/** Both layers: memory, then the shared store, then the fetcher. */
export async function cachedShared<T>(
  key: string,
  ttlMs: number,
  fetcher: () => Promise<T>
): Promise<T> {
  const stored = storedKey(key);
  return cached(stored, ttlMs, async () => {
    const hit = await readLookupCache<T>(stored);
    if (hit !== undefined) return hit;
    const value = await fetcher();
    await writeLookupCache(stored, value, ttlMs);
    return value;
  });
}
