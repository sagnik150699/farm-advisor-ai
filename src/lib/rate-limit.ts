// Best-effort, in-memory sliding-window rate limiter for server actions.
// Scoped to the server instance; a restart or a different instance simply
// starts a fresh window. This is not a substitute for a real distributed
// rate limiter, but it raises the cost of casual abuse of the AI endpoints.

const hits = new Map<string, number[]>();
const MAX_KEYS = 1000;

function prune(key: string, windowStart: number): number[] {
  const timestamps = hits.get(key) ?? [];
  const kept = timestamps.filter((t) => t > windowStart);
  if (kept.length > 0) {
    hits.set(key, kept);
  } else {
    hits.delete(key);
  }
  return kept;
}

function pruneMapOpportunistically(windowStart: number) {
  if (hits.size <= MAX_KEYS) {
    return;
  }
  for (const [key, timestamps] of hits) {
    const kept = timestamps.filter((t) => t > windowStart);
    if (kept.length > 0) {
      hits.set(key, kept);
    } else {
      hits.delete(key);
    }
  }
}

export function isRateLimited(key: string, limit = 30, windowMs = 60_000): boolean {
  const now = Date.now();
  const windowStart = now - windowMs;

  pruneMapOpportunistically(windowStart);

  const timestamps = prune(key, windowStart);

  if (timestamps.length >= limit) {
    return true;
  }

  timestamps.push(now);
  hits.set(key, timestamps);
  return false;
}
