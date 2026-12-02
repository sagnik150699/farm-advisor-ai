import 'server-only';

import { getDb, isProduction, keepAlive, readEnv, type SqlDatabase } from '@/lib/cf-env';
import { guardError } from '@/lib/errors';
import { SITE_ID } from '@/lib/site';

/**
 * Spend and abuse guard, backed by one D1 database shared by the sister sites
 * so the monthly AI budget is a single total across both.
 *
 * - `ai_budget`     one row per calendar month (UTC): micro-USD spent or held.
 * - `ai_usage`      one row per model call, for reading where the money went.
 * - `daily_quota`   per-visitor daily counters (the visitor is a salted hash).
 * - `lookup_cache`  answers to the slow-changing lookups (weather, prices...).
 *
 * In production a missing or failing store refuses the request: an AI call
 * that cannot be counted against the budget is never made.
 */

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS ai_budget (
     month TEXT PRIMARY KEY,
     spent_micro_usd INTEGER NOT NULL DEFAULT 0,
     updated_at INTEGER NOT NULL
   )`,
  `CREATE TABLE IF NOT EXISTS ai_usage (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     at INTEGER NOT NULL,
     site TEXT NOT NULL,
     flow TEXT NOT NULL,
     model TEXT NOT NULL,
     input_tokens INTEGER NOT NULL,
     output_tokens INTEGER NOT NULL,
     cost_micro_usd INTEGER NOT NULL
   )`,
  `CREATE TABLE IF NOT EXISTS daily_quota (
     day TEXT NOT NULL,
     bucket TEXT NOT NULL,
     subject TEXT NOT NULL,
     used INTEGER NOT NULL DEFAULT 0,
     PRIMARY KEY (day, bucket, subject)
   )`,
  `CREATE TABLE IF NOT EXISTS lookup_cache (
     key TEXT PRIMARY KEY,
     value TEXT NOT NULL,
     expires_at INTEGER NOT NULL
   )`,
];

/** The owner's ceiling. No setting can lift the in-app cap above it. */
const OWNER_CEILING_USD = 50;
/** Default cap, kept under the ceiling because this count is an estimate of the bill. */
const DEFAULT_CAP_USD = 45;

/** Requests one visitor may make per day, by how costly the feature is. */
export const DAILY_LIMITS = {
  vision: 10,
  advice: 40,
  lookup: 150,
} as const;

export type QuotaBucket = keyof typeof DAILY_LIMITS;

/**
 * Paid calls one visitor may leave unfinished in a day. A call that is cut
 * off (the visitor went away and it could not finish in time) keeps its
 * budget hold for the rest of the month, so a visitor who keeps doing that is
 * stopped here, long before the holds add up to the monthly budget.
 */
const UNFINISHED_CALLS_PER_DAY = 6;
const UNFINISHED_BUCKET = 'unfinished';

const DAY_MS = 24 * 60 * 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;

let schemaReady: Promise<void> | null = null;

function ensureSchema(db: SqlDatabase): Promise<void> {
  if (!schemaReady) {
    schemaReady = db
      .batch(SCHEMA_STATEMENTS.map((sql) => db.prepare(sql)))
      .then(() => undefined)
      .catch((error) => {
        schemaReady = null;
        throw error;
      });
  }
  return schemaReady;
}

/**
 * Returns the store, or null where there is none (local dev without a
 * database, unit tests). In production "none" is an outage, not a bypass.
 */
async function openStore(): Promise<SqlDatabase | null> {
  const db = getDb();
  if (!db) {
    if (isProduction) throw guardError('unavailable');
    return null;
  }
  try {
    await ensureSchema(db);
  } catch (error) {
    console.error('Guard store is not reachable:', error);
    throw guardError('unavailable');
  }
  return db;
}

export function monthlyCapMicroUsd(): number {
  const configured = Number(readEnv('AI_MONTHLY_BUDGET_USD'));
  const usd = Number.isFinite(configured) && configured > 0 ? configured : DEFAULT_CAP_USD;
  return Math.round(Math.min(usd, OWNER_CEILING_USD) * 1_000_000);
}

export function monthKey(now: Date = new Date()): string {
  return now.toISOString().slice(0, 7);
}

export function dayKey(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export type BudgetHold = { month: string; reserved: number } | null;

/**
 * Sets aside the worst-case cost of a call before it is made. The update and
 * the cap check are one statement, so concurrent requests cannot both squeeze
 * under the cap.
 */
export async function holdBudget(amountMicroUsd: number): Promise<BudgetHold> {
  const db = await openStore();
  if (!db) return null;

  const cap = monthlyCapMicroUsd();
  if (amountMicroUsd > cap) throw guardError('monthly_budget');

  const month = monthKey();
  let row: { spent_micro_usd: number } | null;
  try {
    row = await db
      .prepare(
        `INSERT INTO ai_budget (month, spent_micro_usd, updated_at) VALUES (?1, ?2, ?3)
         ON CONFLICT(month) DO UPDATE SET
           spent_micro_usd = ai_budget.spent_micro_usd + excluded.spent_micro_usd,
           updated_at = excluded.updated_at
         WHERE ai_budget.spent_micro_usd + excluded.spent_micro_usd <= ?4
         RETURNING spent_micro_usd`
      )
      .bind(month, amountMicroUsd, Date.now(), cap)
      .first<{ spent_micro_usd: number }>();
  } catch (error) {
    console.error('Budget hold failed:', error);
    throw guardError('unavailable');
  }

  if (!row) throw guardError('monthly_budget');
  return { month, reserved: amountMicroUsd };
}

export type UsageRecord = {
  flow: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
};

/**
 * Replaces a hold with what the call really cost. If this write fails the
 * hold simply stays, which over-counts: the safe direction for a spend cap.
 */
export async function settleBudget(
  hold: BudgetHold,
  actualMicroUsd: number,
  usage?: UsageRecord
): Promise<void> {
  if (!hold) return;
  const db = getDb();
  if (!db) return;

  const now = Date.now();
  const statements = [
    db
      .prepare(
        `UPDATE ai_budget
            SET spent_micro_usd = MAX(0, spent_micro_usd - ?2 + ?3), updated_at = ?4
          WHERE month = ?1`
      )
      .bind(hold.month, hold.reserved, actualMicroUsd, now),
  ];
  if (usage) {
    statements.push(
      db
        .prepare(
          `INSERT INTO ai_usage (at, site, flow, model, input_tokens, output_tokens, cost_micro_usd)
           VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)`
        )
        .bind(now, SITE_ID, usage.flow, usage.model, usage.inputTokens, usage.outputTokens, actualMicroUsd)
    );
  }

  try {
    await db.batch(statements);
  } catch (error) {
    console.error('Budget settle failed; the hold stays in place:', error);
  }
}

/** Counts one use against a visitor's daily allowance, refusing once it is spent. */
export async function takeDailyQuota(bucket: QuotaBucket, subject: string): Promise<void> {
  const db = await openStore();
  if (!db) return;

  let row: { used: number } | null;
  try {
    row = await db
      .prepare(
        `INSERT INTO daily_quota (day, bucket, subject, used) VALUES (?1, ?2, ?3, 1)
         ON CONFLICT(day, bucket, subject) DO UPDATE SET used = daily_quota.used + 1
         WHERE daily_quota.used < ?4
         RETURNING used`
      )
      .bind(dayKey(), bucket, subject, DAILY_LIMITS[bucket])
      .first<{ used: number }>();
  } catch (error) {
    console.error('Daily quota check failed:', error);
    throw guardError('unavailable');
  }

  if (!row) throw guardError('daily_limit');
  pruneWhenDue(db);
}

/**
 * Marks a paid call as started for this visitor and returns the day the mark
 * was written under. `finishPaidCall` takes the mark away again; a call that
 * never finishes leaves it in place.
 */
export async function startPaidCall(subject: string): Promise<string | null> {
  const db = await openStore();
  if (!db) return null;

  const day = dayKey();
  let row: { used: number } | null;
  try {
    row = await db
      .prepare(
        `INSERT INTO daily_quota (day, bucket, subject, used) VALUES (?1, ?2, ?3, 1)
         ON CONFLICT(day, bucket, subject) DO UPDATE SET used = daily_quota.used + 1
         WHERE daily_quota.used < ?4
         RETURNING used`
      )
      .bind(day, UNFINISHED_BUCKET, subject, UNFINISHED_CALLS_PER_DAY)
      .first<{ used: number }>();
  } catch (error) {
    console.error('Paid-call mark failed:', error);
    throw guardError('unavailable');
  }

  if (!row) throw guardError('daily_limit');
  return day;
}

/** Takes away the mark `startPaidCall` set. A failure only leaves the mark, which errs on the strict side. */
export async function finishPaidCall(subject: string, startedOn: string | null): Promise<void> {
  const db = getDb();
  if (!db || !startedOn) return;
  try {
    await db
      .prepare(
        `UPDATE daily_quota SET used = MAX(0, used - 1)
          WHERE day = ?1 AND bucket = ?2 AND subject = ?3`
      )
      .bind(startedOn, UNFINISHED_BUCKET, subject)
      .run();
  } catch (error) {
    console.error('Paid-call mark could not be cleared:', error);
  }
}

/** Cross-instance cache read. A cache problem is never an error for the visitor. */
export async function readLookupCache<T>(key: string): Promise<T | undefined> {
  const db = getDb();
  if (!db) return undefined;
  try {
    await ensureSchema(db);
    const row = await db
      .prepare(`SELECT value FROM lookup_cache WHERE key = ?1 AND expires_at > ?2`)
      .bind(key, Date.now())
      .first<{ value: string }>();
    return row ? (JSON.parse(row.value) as T) : undefined;
  } catch (error) {
    console.error('Lookup cache read failed:', error);
    return undefined;
  }
}

export async function writeLookupCache(key: string, value: unknown, ttlMs: number): Promise<void> {
  const db = getDb();
  if (!db) return;
  try {
    await ensureSchema(db);
    await db
      .prepare(`INSERT OR REPLACE INTO lookup_cache (key, value, expires_at) VALUES (?1, ?2, ?3)`)
      .bind(key, JSON.stringify(value), Date.now() + ttlMs)
      .run();
  } catch (error) {
    console.error('Lookup cache write failed:', error);
  }
}

let lastPruneAt = 0;

/**
 * Deletes rows that are past their keep time: at most once an hour per Worker
 * instance, and allowed to finish after the response has gone out.
 */
function pruneWhenDue(db: SqlDatabase): void {
  const now = Date.now();
  if (now - lastPruneAt < HOUR_MS) return;
  lastPruneAt = now;
  keepAlive(prune(db));
}

async function prune(db: SqlDatabase): Promise<void> {
  const now = Date.now();
  try {
    await db.batch([
      db.prepare(`DELETE FROM lookup_cache WHERE expires_at < ?1`).bind(now),
      db.prepare(`DELETE FROM daily_quota WHERE day < ?1`).bind(dayKey(new Date(now - 2 * DAY_MS))),
      db.prepare(`DELETE FROM ai_usage WHERE at < ?1`).bind(now - 120 * DAY_MS),
    ]);
  } catch (error) {
    console.error('Guard store prune failed:', error);
  }
}
