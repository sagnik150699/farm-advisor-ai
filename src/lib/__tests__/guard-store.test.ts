import { DatabaseSync } from 'node:sqlite'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import type { SqlDatabase, SqlStatement } from '@/lib/cf-env'

/**
 * Runs the guard store's real SQL against an in-memory SQLite database, so the
 * cap check, the quota check and the upserts are tested as written.
 */
type SqlValue = null | number | bigint | string

function createDatabase(): { db: SqlDatabase; raw: DatabaseSync } {
  const raw = new DatabaseSync(':memory:')

  const statement = (sql: string, values: SqlValue[] = []): SqlStatement => ({
    bind: (...next) => statement(sql, next as SqlValue[]),
    first: async <T>() => (raw.prepare(sql).get(...values) ?? null) as T | null,
    run: async () => raw.prepare(sql).run(...values),
  })

  return {
    raw,
    db: {
      prepare: (sql) => statement(sql),
      batch: async (statements) => {
        for (const item of statements) await item.run()
        return []
      },
    },
  }
}

type Setup = { production?: boolean; budgetUsd?: string; withDatabase?: boolean }

async function loadStore({ production = false, budgetUsd, withDatabase = true }: Setup = {}) {
  vi.resetModules()
  const { db, raw } = createDatabase()
  // Work the store hands to the runtime to finish after the response.
  const background: Promise<unknown>[] = []
  vi.doMock('@/lib/cf-env', () => ({
    isProduction: production,
    getDb: () => (withDatabase ? db : undefined),
    readEnv: (name: string) => (name === 'AI_MONTHLY_BUDGET_USD' ? budgetUsd : undefined),
    keepAlive: (work: Promise<unknown>) => {
      background.push(work)
    },
  }))
  const store = await import('@/lib/guard-store')
  const spent = () =>
    (raw.prepare('SELECT spent_micro_usd AS spent FROM ai_budget').get() as { spent: number } | undefined)
      ?.spent ?? 0
  return { store, raw, spent, background }
}

const USD = 1_000_000

beforeEach(() => {
  vi.restoreAllMocks()
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

describe('monthly budget', () => {
  it('defaults to $45 and can never be set above the $50 ceiling', async () => {
    expect((await loadStore()).store.monthlyCapMicroUsd()).toBe(45 * USD)
    expect((await loadStore({ budgetUsd: '20' })).store.monthlyCapMicroUsd()).toBe(20 * USD)
    expect((await loadStore({ budgetUsd: '500' })).store.monthlyCapMicroUsd()).toBe(50 * USD)
    expect((await loadStore({ budgetUsd: 'lots' })).store.monthlyCapMicroUsd()).toBe(45 * USD)
    expect((await loadStore({ budgetUsd: '-3' })).store.monthlyCapMicroUsd()).toBe(45 * USD)
  })

  it('holds the worst case, then settles to the real cost', async () => {
    const { store, spent, raw } = await loadStore({ budgetUsd: '10' })

    const hold = await store.holdBudget(260_000)
    expect(spent()).toBe(260_000)

    await store.settleBudget(hold, 61_000, {
      flow: 'pest_identification',
      model: 'claude-opus-5-5',
      inputTokens: 2400,
      outputTokens: 2570,
    })
    expect(spent()).toBe(61_000)

    const usage = raw.prepare('SELECT site, flow, model, cost_micro_usd AS cost FROM ai_usage').all()
    expect(usage).toEqual([
      { site: 'farm-advisor-ai', flow: 'pest_identification', model: 'claude-opus-5-5', cost: 61_000 },
    ])
  })

  it('refuses a call once the month is spent, and leaves the total untouched', async () => {
    const { store, spent } = await loadStore({ budgetUsd: '1' })

    await store.holdBudget(900_000)
    await expect(store.holdBudget(200_000)).rejects.toMatchObject({ code: 'monthly_budget' })
    expect(spent()).toBe(900_000)

    // A call that still fits is allowed.
    await store.holdBudget(100_000)
    expect(spent()).toBe(1 * USD)
  })

  it('refuses a single call dearer than the whole cap', async () => {
    const { store, spent } = await loadStore({ budgetUsd: '1' })
    await expect(store.holdBudget(2 * USD)).rejects.toMatchObject({ code: 'monthly_budget' })
    expect(spent()).toBe(0)
  })

  it('cannot be pushed over the cap by many requests at once', async () => {
    const { store, spent } = await loadStore({ budgetUsd: '1' })

    const results = await Promise.allSettled(
      Array.from({ length: 40 }, () => store.holdBudget(100_000))
    )
    const granted = results.filter((result) => result.status === 'fulfilled').length

    expect(granted).toBe(10)
    expect(spent()).toBe(1 * USD)
  })

  it('releases a hold in full when the call cost nothing', async () => {
    const { store, spent } = await loadStore()
    const hold = await store.holdBudget(300_000)
    await store.settleBudget(hold, 0)
    expect(spent()).toBe(0)
  })

  it('starts each calendar month from zero', async () => {
    const { store, raw } = await loadStore({ budgetUsd: '1' })
    vi.useFakeTimers()
    try {
      vi.setSystemTime(new Date('2026-12-31T23:59:00Z'))
      await store.holdBudget(1 * USD)
      await expect(store.holdBudget(1)).rejects.toMatchObject({ code: 'monthly_budget' })

      vi.setSystemTime(new Date('2027-01-01T00:01:00Z'))
      await store.holdBudget(400_000)
    } finally {
      vi.useRealTimers()
    }
    const rows = raw.prepare('SELECT month, spent_micro_usd AS spent FROM ai_budget ORDER BY month').all()
    expect(rows).toEqual([
      { month: '2026-12', spent: 1 * USD },
      { month: '2027-01', spent: 400_000 },
    ])
  })
})

describe('daily quota', () => {
  it('allows the daily number of uses, then refuses that visitor only', async () => {
    const { store } = await loadStore()
    const limit = store.DAILY_LIMITS.vision

    for (let use = 0; use < limit; use += 1) {
      await store.takeDailyQuota('vision', 'visitor-a')
    }
    await expect(store.takeDailyQuota('vision', 'visitor-a')).rejects.toMatchObject({
      code: 'daily_limit',
    })

    // Another visitor, and another kind of feature, are unaffected.
    await store.takeDailyQuota('vision', 'visitor-b')
    await store.takeDailyQuota('advice', 'visitor-a')
  })
})

describe('paid calls a visitor leaves unfinished', () => {
  it('stops a visitor after six calls that never finished, and frees a place when one does', async () => {
    const { store } = await loadStore()

    const days: (string | null)[] = []
    for (let call = 0; call < 6; call += 1) {
      days.push(await store.startPaidCall('visitor-a'))
    }
    await expect(store.startPaidCall('visitor-a')).rejects.toMatchObject({ code: 'daily_limit' })

    // Another visitor is unaffected.
    await store.startPaidCall('visitor-b')

    await store.finishPaidCall('visitor-a', days[0])
    await store.startPaidCall('visitor-a')
    await expect(store.startPaidCall('visitor-a')).rejects.toMatchObject({ code: 'daily_limit' })
  })

  it('leaves no mark behind when every call finishes', async () => {
    const { store, raw } = await loadStore()
    for (let call = 0; call < 20; call += 1) {
      await store.finishPaidCall('visitor-a', await store.startPaidCall('visitor-a'))
    }
    const row = raw.prepare("SELECT used FROM daily_quota WHERE bucket = 'unfinished'").get()
    expect(row).toEqual({ used: 0 })
  })

  it('does nothing without a database', async () => {
    const { store } = await loadStore({ withDatabase: false })
    expect(await store.startPaidCall('visitor-a')).toBeNull()
    await store.finishPaidCall('visitor-a', null)
  })
})

describe('clean-up of old rows', () => {
  it('deletes rows past their keep time on the first use, then at most once an hour', async () => {
    const { store, raw, background } = await loadStore()
    vi.useFakeTimers()
    try {
      vi.setSystemTime(new Date('2026-12-02T09:00:00Z'))
      await store.writeLookupCache('old', 1, 1000)
      await store.writeLookupCache('fresh', 1, 3 * 24 * 60 * 60 * 1000)
      raw.prepare("INSERT INTO daily_quota (day, bucket, subject, used) VALUES ('2026-11-01', 'vision', 'gone', 3)").run()
      raw
        .prepare(
          "INSERT INTO ai_usage (at, site, flow, model, input_tokens, output_tokens, cost_micro_usd) VALUES (?, 's', 'f', 'm', 1, 1, 1)"
        )
        .run(Date.parse('2026-07-01T00:00:00Z'))

      vi.setSystemTime(new Date('2026-12-02T10:00:00Z'))
      await store.takeDailyQuota('lookup', 'visitor-a')
      expect(background).toHaveLength(1)
      await Promise.all(background)

      expect(raw.prepare('SELECT key FROM lookup_cache').all()).toEqual([{ key: 'fresh' }])
      expect(raw.prepare("SELECT COUNT(*) AS n FROM daily_quota WHERE subject = 'gone'").get()).toEqual({ n: 0 })
      expect(raw.prepare('SELECT COUNT(*) AS n FROM ai_usage').get()).toEqual({ n: 0 })

      // Within the hour: no second clean-up.
      await store.takeDailyQuota('lookup', 'visitor-a')
      expect(background).toHaveLength(1)

      vi.setSystemTime(new Date('2026-12-02T11:00:01Z'))
      await store.takeDailyQuota('lookup', 'visitor-a')
      expect(background).toHaveLength(2)
    } finally {
      vi.useRealTimers()
    }
  })
})

describe('lookup cache', () => {
  it('returns a stored answer until it expires', async () => {
    const { store } = await loadStore()
    vi.useFakeTimers()
    try {
      vi.setSystemTime(new Date('2026-12-02T09:00:00Z'))
      await store.writeLookupCache('weather:pune', { temperature: '24°C' }, 30 * 60 * 1000)
      expect(await store.readLookupCache('weather:pune')).toEqual({ temperature: '24°C' })
      expect(await store.readLookupCache('weather:delhi')).toBeUndefined()

      vi.setSystemTime(new Date('2026-12-02T09:31:00Z'))
      expect(await store.readLookupCache('weather:pune')).toBeUndefined()
    } finally {
      vi.useRealTimers()
    }
  })
})

describe('without a database', () => {
  it('lets local dev and tests through', async () => {
    const { store } = await loadStore({ withDatabase: false })
    expect(await store.holdBudget(100_000)).toBeNull()
    await store.takeDailyQuota('vision', 'visitor-a')
    await store.settleBudget(null, 0)
  })

  it('refuses every AI call in production rather than spend uncounted money', async () => {
    const { store } = await loadStore({ withDatabase: false, production: true })
    await expect(store.holdBudget(100_000)).rejects.toMatchObject({ code: 'unavailable' })
    await expect(store.takeDailyQuota('vision', 'visitor-a')).rejects.toMatchObject({
      code: 'unavailable',
    })
  })
})
