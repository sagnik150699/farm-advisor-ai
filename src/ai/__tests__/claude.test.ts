import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

/**
 * The money rules of the one door to Claude, with the SDK and the budget
 * store replaced by stand-ins: how much is held, when a call is tried again,
 * and what happens to the hold when a call fails.
 */
const sdk = vi.hoisted(() => {
  class APIError extends Error {
    status: number | undefined
    constructor(status: number | undefined, message: string) {
      super(message)
      this.status = status
    }
  }
  return { APIError, parse: vi.fn(), options: [] as Record<string, unknown>[] }
})

const store = vi.hoisted(() => ({
  holdBudget: vi.fn(async (amount: number) => ({ month: '2026-12', reserved: amount })),
  settleBudget: vi.fn(async () => {}),
}))

vi.mock('@anthropic-ai/sdk', () => {
  class Anthropic {
    static APIError = sdk.APIError
    beta = { messages: { parse: sdk.parse } }
    constructor(options: Record<string, unknown>) {
      sdk.options.push(options)
    }
  }
  return { default: Anthropic }
})

vi.mock('@/lib/guard-store', () => store)

vi.mock('@/lib/cf-env', () => ({
  isProduction: false,
  readEnv: (name: string) => (name === 'ANTHROPIC_API_KEY' ? 'test-key' : undefined),
}))

const answer = (model: string, usage: Record<string, unknown>) => ({
  model,
  usage,
  stop_reason: 'end_turn',
  content: [{ type: 'text', text: 'Sow after the first rain.' }],
})

const ask = async (tier: 'vision' | 'advice' | 'lookup', maxTokens = 1000) => {
  const { generateText } = await import('@/ai/claude')
  return generateText({ flow: 'test_flow', tier, system: 'x'.repeat(1000), content: 'y'.repeat(1000), maxTokens })
}

beforeEach(() => {
  vi.resetModules()
  vi.clearAllMocks()
  sdk.options.length = 0
  vi.spyOn(console, 'log').mockImplementation(() => {})
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('budget hold', () => {
  it('covers two attempts where a refusal fallback can run, and one where it cannot', async () => {
    sdk.parse.mockResolvedValue(answer('claude-sonnet-5-5', { input_tokens: 10, output_tokens: 10 }))

    // 3,000 estimated input tokens (system + question + framing), 1,000 output tokens.
    await ask('advice')
    expect(store.holdBudget).toHaveBeenLastCalledWith(2 * (3000 * 2 + 1000 * 10))

    await ask('vision')
    expect(store.holdBudget).toHaveBeenLastCalledWith(2 * (3000 * 5 + 1000 * 25))

    await ask('lookup')
    expect(store.holdBudget).toHaveBeenLastCalledWith(Math.ceil(3000 * 0.1 + 1000 * 0.5))
  })

  it('still covers a fallback that bills two complete attempts', async () => {
    const full = { input_tokens: 3000, output_tokens: 1000 }
    sdk.parse.mockResolvedValue(
      answer('claude-opus-5', {
        ...full,
        iterations: [
          { type: 'message', ...full },
          { type: 'fallback_message', ...full },
        ],
      })
    )

    await ask('vision')

    const held = store.holdBudget.mock.calls[0][0]
    const [, settled] = store.settleBudget.mock.calls[0] as unknown as [unknown, number]
    expect(settled).toBe(2 * (3000 * 5 + 1000 * 25))
    expect(settled).toBeLessThanOrEqual(held)
  })
})

describe('retries', () => {
  it('leaves retrying to this module, never to the SDK', async () => {
    sdk.parse.mockResolvedValue(answer('claude-haiku-5-5', { input_tokens: 10, output_tokens: 10 }))
    await ask('lookup')
    expect(sdk.options[0]).toMatchObject({ maxRetries: 0 })
  })

  it('tries once more after an answer that was not billed, under the same hold', async () => {
    sdk.parse
      .mockRejectedValueOnce(new sdk.APIError(529, 'overloaded'))
      .mockResolvedValueOnce(answer('claude-sonnet-5-5', { input_tokens: 100, output_tokens: 50 }))

    const pending = ask('advice')
    await vi.advanceTimersByTimeAsync(1000)
    expect(await pending).toBe('Sow after the first rain.')

    expect(sdk.parse).toHaveBeenCalledTimes(2)
    expect(store.holdBudget).toHaveBeenCalledTimes(1)
    expect(store.settleBudget).toHaveBeenCalledTimes(1)
    expect(store.settleBudget).toHaveBeenCalledWith(
      expect.objectContaining({ month: '2026-12' }),
      100 * 2 + 50 * 10,
      expect.objectContaining({ flow: 'test_flow', model: 'claude-sonnet-5-5' })
    )
  })

  it('gives the hold back when the API refuses the request outright', async () => {
    sdk.parse.mockRejectedValue(new sdk.APIError(400, 'bad request'))

    await expect(ask('advice')).rejects.toThrow('bad request')

    expect(sdk.parse).toHaveBeenCalledTimes(1)
    expect(store.settleBudget).toHaveBeenCalledWith(expect.objectContaining({ month: '2026-12' }), 0)
  })

  it('gives the hold back after two unbilled failures, and stops there', async () => {
    sdk.parse.mockRejectedValue(new sdk.APIError(503, 'unavailable'))

    const pending = ask('advice').catch((error: Error) => error.message)
    await vi.advanceTimersByTimeAsync(1000)
    expect(await pending).toBe('unavailable')

    expect(sdk.parse).toHaveBeenCalledTimes(2)
    expect(store.settleBudget).toHaveBeenCalledTimes(1)
    expect(store.settleBudget).toHaveBeenCalledWith(expect.objectContaining({ month: '2026-12' }), 0)
  })

  it('keeps the hold and does not try again after a timeout or a dropped connection', async () => {
    sdk.parse.mockRejectedValue(new sdk.APIError(undefined, 'Request timed out.'))

    await expect(ask('vision')).rejects.toThrow('Request timed out.')

    // The attempt may have been billed, so nothing is released and nothing is re-sent.
    expect(sdk.parse).toHaveBeenCalledTimes(1)
    expect(store.settleBudget).not.toHaveBeenCalled()
  })

  it('keeps the hold when a retry ends in a timeout', async () => {
    sdk.parse
      .mockRejectedValueOnce(new sdk.APIError(429, 'slow down'))
      .mockRejectedValueOnce(new sdk.APIError(undefined, 'Connection error.'))

    const pending = ask('advice').catch((error: Error) => error.message)
    await vi.advanceTimersByTimeAsync(1000)
    expect(await pending).toBe('Connection error.')

    expect(sdk.parse).toHaveBeenCalledTimes(2)
    expect(store.settleBudget).not.toHaveBeenCalled()
  })
})
