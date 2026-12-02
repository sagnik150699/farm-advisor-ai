import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
  HUMAN_PASS_TTL_SECONDS,
  humanCheckEnforced,
  isPassValid,
  issuePass,
  subjectFor,
  verifyTurnstileToken,
} from '@/lib/human-pass'

const NOW = Date.UTC(2026, 11, 2, 9, 0, 0)

beforeEach(() => {
  process.env.HUMAN_PASS_SECRET = 'test-signing-secret'
  process.env.TURNSTILE_SECRET_KEY = 'test-turnstile-secret'
  process.env.TURNSTILE_HOSTNAMES = 'farm.example.com'
})

afterEach(() => {
  delete process.env.HUMAN_PASS_SECRET
  delete process.env.TURNSTILE_SECRET_KEY
  delete process.env.TURNSTILE_HOSTNAMES
  vi.unstubAllGlobals()
})

describe('human pass cookie', () => {
  it('accepts a pass it issued, for the same visitor, until it expires', async () => {
    const subject = await subjectFor('203.0.113.7')
    const pass = await issuePass(subject, NOW)

    expect(pass.expiresAt).toBe(NOW + HUMAN_PASS_TTL_SECONDS * 1000)
    expect(await isPassValid(pass.value, subject, NOW + 1000)).toBe(true)
    expect(await isPassValid(pass.value, subject, pass.expiresAt - 1)).toBe(true)
    expect(await isPassValid(pass.value, subject, pass.expiresAt)).toBe(false)
  })

  it('rejects a pass presented by a different visitor', async () => {
    const pass = await issuePass(await subjectFor('203.0.113.7'), NOW)
    expect(await isPassValid(pass.value, await subjectFor('198.51.100.9'), NOW + 1000)).toBe(false)
  })

  it('rejects a pass whose expiry was pushed forward', async () => {
    const subject = await subjectFor('203.0.113.7')
    const pass = await issuePass(subject, NOW)
    const [expires, signature] = pass.value.split('.')
    const forged = `${Number(expires) + 86_400}.${signature}`
    expect(await isPassValid(forged, subject, NOW + 1000)).toBe(false)
  })

  it('rejects a correctly signed pass that claims to last longer than this server allows', async () => {
    const subject = await subjectFor('203.0.113.7')
    // Signed with the real secret, but as if issued ten days from now.
    const farFuture = await issuePass(subject, NOW + 10 * 24 * 60 * 60 * 1000)
    expect(await isPassValid(farFuture.value, subject, NOW)).toBe(false)
  })

  it('rejects a pass signed for another site with the same secret', async () => {
    const subject = await subjectFor('203.0.113.7')
    const expires = Math.floor(NOW / 1000) + HUMAN_PASS_TTL_SECONDS
    const sign = async (text: string) => {
      const key = await crypto.subtle.importKey(
        'raw',
        new TextEncoder().encode('test-signing-secret'),
        { name: 'HMAC', hash: 'SHA-256' },
        false,
        ['sign']
      )
      const bytes = new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(text)))
      return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
    }

    const otherSite = `${expires}.${await sign(`another-site.${expires}.${subject}`)}`
    const noSite = `${expires}.${await sign(`${expires}.${subject}`)}`
    expect(await isPassValid(otherSite, subject, NOW + 1000)).toBe(false)
    expect(await isPassValid(noSite, subject, NOW + 1000)).toBe(false)

    // The same construction with this site's name is what the server issues.
    const own = await issuePass(subject, NOW)
    expect(await isPassValid(own.value, subject, NOW + 1000)).toBe(true)
  })

  it('treats every address of one IPv6 /64 as the same visitor', async () => {
    const subject = await subjectFor('2001:db8:12:34::1')
    expect(await subjectFor('2001:db8:12:34:aaaa:bbbb:cccc:dddd')).toBe(subject)
    expect(await subjectFor('2001:db8:12:35::1')).not.toBe(subject)

    const pass = await issuePass(subject, NOW)
    expect(await isPassValid(pass.value, await subjectFor('2001:db8:12:34::2'), NOW + 1000)).toBe(true)
  })

  it('rejects a pass signed with another secret', async () => {
    const subject = await subjectFor('203.0.113.7')
    const pass = await issuePass(subject, NOW)
    process.env.HUMAN_PASS_SECRET = 'a-different-secret'
    // subjectFor is salted with the secret, so recompute it as the server would.
    expect(await isPassValid(pass.value, await subjectFor('203.0.113.7'), NOW + 1000)).toBe(false)
  })

  it('rejects missing and malformed cookies without throwing', async () => {
    const subject = await subjectFor('203.0.113.7')
    for (const value of [undefined, '', 'abc', '.', '123.', '1764666000.not base64!', 'x'.repeat(500)]) {
      expect(await isPassValid(value, subject, NOW)).toBe(false)
    }
  })

  it('never stores the raw address: the subject is a salted hash', async () => {
    const subject = await subjectFor('203.0.113.7')
    expect(subject).toMatch(/^[0-9a-f]{32}$/)
    expect(subject).not.toContain('203')
    expect(await subjectFor('203.0.113.7')).toBe(subject)
  })

  it('reports the check as enforced only when both secrets are set', () => {
    expect(humanCheckEnforced()).toBe(true)
    delete process.env.TURNSTILE_SECRET_KEY
    expect(humanCheckEnforced()).toBe(false)
  })
})

describe('verifyTurnstileToken', () => {
  const reply = (body: unknown, ok = true) =>
    vi.fn(async () => ({ ok, json: async () => body }) as Response)

  const good = { success: true, action: 'human_pass', hostname: 'farm.example.com' }

  it('accepts a token Cloudflare confirms for this site and action', async () => {
    const fetchMock = reply(good)
    vi.stubGlobal('fetch', fetchMock)

    expect(await verifyTurnstileToken('token-123', '203.0.113.7')).toBe(true)

    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe('https://challenges.cloudflare.com/turnstile/v0/siteverify')
    const sent = init.body as URLSearchParams
    expect(sent.get('secret')).toBe('test-turnstile-secret')
    expect(sent.get('response')).toBe('token-123')
    expect(sent.get('remoteip')).toBe('203.0.113.7')
  })

  it.each([
    ['Cloudflare says no', { ...good, success: false }],
    ['the token was issued for another action', { ...good, action: 'signup' }],
    ['the token was issued on another site', { ...good, hostname: 'evil.example.net' }],
    ['the token was issued on localhost', { ...good, hostname: 'localhost' }],
    ['the answer has no hostname', { success: true, action: 'human_pass' }],
  ])('rejects when %s', async (_label, body) => {
    vi.stubGlobal('fetch', reply(body))
    expect(await verifyTurnstileToken('token-123', '203.0.113.7')).toBe(false)
  })

  it('fails closed on a network error or a non-200 answer', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('offline') }))
    expect(await verifyTurnstileToken('token-123', '203.0.113.7')).toBe(false)

    vi.stubGlobal('fetch', reply(good, false))
    expect(await verifyTurnstileToken('token-123', '203.0.113.7')).toBe(false)
  })

  it('rejects bad tokens without calling Cloudflare', async () => {
    const fetchMock = reply(good)
    vi.stubGlobal('fetch', fetchMock)

    for (const token of ['', 'x'.repeat(2049), undefined, 42, { token: 'x' }]) {
      expect(await verifyTurnstileToken(token, '203.0.113.7')).toBe(false)
    }
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('rejects everything when no hostname is configured', async () => {
    delete process.env.TURNSTILE_HOSTNAMES
    const fetchMock = reply(good)
    vi.stubGlobal('fetch', fetchMock)

    expect(await verifyTurnstileToken('token-123', '203.0.113.7')).toBe(false)
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
