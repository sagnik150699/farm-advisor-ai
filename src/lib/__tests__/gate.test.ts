import { DatabaseSync } from 'node:sqlite'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import type { SqlDatabase, SqlStatement } from '@/lib/cf-env'

/**
 * The gate as a visitor meets it: the server actions with a request (an
 * address), the real guard store on an in-memory database, and stand-ins for
 * the model calls.
 */
const flows = vi.hoisted(() => ({
  identifyPestOrDisease: vi.fn(),
  guessSoilType: vi.fn(),
}))

vi.mock('@/ai/flows/generate-crop-recommendations', () => ({ generateCropRecommendations: vi.fn() }))
vi.mock('@/ai/flows/identify-pests-and-diseases', () => ({ identifyPestOrDisease: flows.identifyPestOrDisease }))
vi.mock('@/ai/flows/get-location-details', () => ({ getLocationDetails: vi.fn() }))
vi.mock('@/ai/flows/get-weather-report', () => ({ getWeatherReport: vi.fn() }))
vi.mock('@/ai/flows/get-market-prices', () => ({ getMarketPrices: vi.fn() }))
vi.mock('@/ai/flows/guess-soil-type', () => ({ guessSoilType: flows.guessSoilType }))
vi.mock('@/ai/flows/follow-up-remedy-question', () => ({ followUpRemedyQuestion: vi.fn() }))
vi.mock('@/ai/flows/follow-up-crop-question', () => ({ followUpCropQuestion: vi.fn() }))
vi.mock('@/ai/flows/generate-complete-recommendations', () => ({ generateCompleteRecommendations: vi.fn() }))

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

const visitor = { ip: '203.0.113.7' }

async function loadSite() {
  vi.resetModules()
  const { db, raw } = createDatabase()
  vi.doMock('@/lib/cf-env', () => ({
    isProduction: false,
    getDb: () => db,
    readEnv: () => undefined,
    keepAlive: () => {},
  }))
  vi.doMock('@/lib/request-context', async () => {
    const { addressScope } = await import('@/lib/address')
    return {
      getRequestContext: async () => ({
        ip: visitor.ip,
        scope: addressScope(visitor.ip),
        getCookie: () => undefined,
        setCookie: () => {},
      }),
    }
  })
  const actions = await import('@/lib/actions')
  const { storedKey } = await import('@/lib/server-cache')
  return { actions, raw, storedKey }
}

const photo = { photoDataUri: 'data:image/png;base64,AAAA', language: 'en' }

beforeEach(() => {
  vi.clearAllMocks()
  vi.spyOn(console, 'error').mockImplementation(() => {})
  visitor.ip = '203.0.113.7'
})

describe('one visitor, many IPv6 addresses', () => {
  it('counts every address of one /64 against the same daily allowance', async () => {
    const { actions } = await loadSite()
    flows.identifyPestOrDisease.mockResolvedValue({ diagnosis: 'rust' })

    for (let use = 0; use < 10; use += 1) {
      visitor.ip = `2001:db8:12:34::${(use + 1).toString(16)}`
      expect((await actions.handlePestIdentification(photo)).success).toBe(true)
    }

    visitor.ip = '2001:db8:12:34:ffff:ffff:ffff:ffff'
    expect(await actions.handlePestIdentification(photo)).toMatchObject({ success: false, code: 'daily_limit' })
    expect(flows.identifyPestOrDisease).toHaveBeenCalledTimes(10)

    // A different /64 is a different visitor.
    visitor.ip = '2001:db8:12:35::1'
    expect((await actions.handlePestIdentification(photo)).success).toBe(true)
  })
})

describe('paid calls a visitor abandons', () => {
  it('refuses more paid calls once six are left unfinished, and recovers when they finish', async () => {
    const { actions } = await loadSite()
    const finish: (() => void)[] = []
    flows.identifyPestOrDisease.mockImplementation(
      () => new Promise((resolve) => finish.push(() => resolve({ diagnosis: 'rust' })))
    )

    const pending = Array.from({ length: 6 }, () => actions.handlePestIdentification(photo))
    await vi.waitFor(() => expect(flows.identifyPestOrDisease).toHaveBeenCalledTimes(6))

    expect(await actions.handlePestIdentification(photo)).toMatchObject({ success: false, code: 'daily_limit' })
    expect(flows.identifyPestOrDisease).toHaveBeenCalledTimes(6)

    finish.forEach((done) => done())
    expect((await Promise.all(pending)).every((result) => result.success)).toBe(true)

    const next = actions.handlePestIdentification(photo)
    await vi.waitFor(() => expect(flows.identifyPestOrDisease).toHaveBeenCalledTimes(7))
    finish[6]()
    expect((await next).success).toBe(true)
  })

  it('clears the mark when the model call fails', async () => {
    const { actions, raw } = await loadSite()
    flows.identifyPestOrDisease.mockRejectedValue(new Error('upstream'))

    for (let use = 0; use < 8; use += 1) {
      expect((await actions.handlePestIdentification(photo)).success).toBe(false)
    }
    expect(raw.prepare("SELECT used FROM daily_quota WHERE bucket = 'unfinished'").get()).toEqual({ used: 0 })
  })
})

describe('shared lookup cache', () => {
  it('reads only answers this site stored itself', async () => {
    const { actions, raw, storedKey } = await loadSite()
    const later = Date.now() + 60 * 60 * 1000

    // Force the schema into place, then plant an entry without a site name
    // (the old key form) and one written by another site.
    flows.guessSoilType.mockResolvedValue({ soilType: 'Alluvial' })
    await actions.handleGuessSoilType({ location: 'Warm-up' })
    const seed = raw.prepare('INSERT INTO lookup_cache (key, value, expires_at) VALUES (?, ?, ?)')
    seed.run('soil:kyiv', JSON.stringify({ soilType: 'From an old entry' }), later)
    seed.run('another-site:v2:soil:kyiv', JSON.stringify({ soilType: 'From another site' }), later)
    flows.guessSoilType.mockClear()

    flows.guessSoilType.mockResolvedValue({ soilType: 'Loamy' })
    expect(await actions.handleGuessSoilType({ location: 'Kyiv' })).toEqual({
      success: true,
      data: { soilType: 'Loamy' },
    })
    expect(flows.guessSoilType).toHaveBeenCalledTimes(1)

    const own = raw.prepare('SELECT value FROM lookup_cache WHERE key = ?').get(storedKey('soil:kyiv'))
    expect(own).toEqual({ value: JSON.stringify({ soilType: 'Loamy' }) })
    expect(storedKey('soil:kyiv')).not.toBe('soil:kyiv')
  })
})
