import 'server-only';

import { readLookupCache, writeLookupCache } from '@/lib/guard-store';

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
  return cached(key, ttlMs, async () => {
    const stored = await readLookupCache<T>(key);
    if (stored !== undefined) return stored;
    const value = await fetcher();
    await writeLookupCache(key, value, ttlMs);
    return value;
  });
}
