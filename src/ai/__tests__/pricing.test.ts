import { describe, expect, it } from 'vitest'

import {
  costMicroUsd,
  priceFor,
  reservationMicroUsd,
  responseCostMicroUsd,
} from '@/ai/pricing'

describe('pricing', () => {
  it('prices a call in whole micro-dollars (tokens x USD per million tokens)', () => {
    // 1,000 input + 2,000 output on Claude Opus 5.5 = $0.004 + $0.04 = $0.044
    expect(
      costMicroUsd({ input_tokens: 1000, output_tokens: 2000 }, priceFor('claude-opus-5-5'))
    ).toBe(44_000)
    // Same call on Claude Sonnet 5.5 = $0.002 + $0.02
    expect(
      costMicroUsd({ input_tokens: 1000, output_tokens: 2000 }, priceFor('claude-sonnet-5-5'))
    ).toBe(22_000)
    // And on Claude Haiku 5.5 = $0.0001 + $0.001
    expect(
      costMicroUsd({ input_tokens: 1000, output_tokens: 2000 }, priceFor('claude-haiku-5-5'))
    ).toBe(1_100)
  })

  it('rounds fractions of a micro-dollar up, never down', () => {
    expect(costMicroUsd({ input_tokens: 1, output_tokens: 0 }, priceFor('claude-haiku-5-5'))).toBe(1)
  })

  it('counts cache writes and reads', () => {
    const price = priceFor('claude-opus-5-5')
    expect(
      costMicroUsd(
        { input_tokens: 0, output_tokens: 0, cache_creation_input_tokens: 1000, cache_read_input_tokens: 1000 },
        price
      )
    ).toBe(5_200)
  })

  it('switches Claude Haiku 5.5 to its long-prompt rates above 100,000 prompt tokens', () => {
    expect(priceFor('claude-haiku-5-5', 100_000).input).toBe(0.1)
    expect(priceFor('claude-haiku-5-5', 100_001).input).toBe(0.5)
    expect(priceFor('claude-haiku-5-5', 100_001).output).toBe(2.5)
  })

  it('prices an unknown model at the highest known rate', () => {
    expect(priceFor('some-future-model')).toEqual(priceFor('claude-opus-5'))
  })

  it('charges the dearer rate when a fallback model served the response', () => {
    const usage = { input_tokens: 1000, output_tokens: 1000 }
    const own = responseCostMicroUsd('claude-opus-5-5', 'claude-opus-5-5', usage)
    const fallback = responseCostMicroUsd('claude-opus-5-5', 'claude-opus-5', usage)
    expect(own).toBe(24_000)
    expect(fallback).toBe(30_000)
  })

  it('counts every attempt when a fallback ran', () => {
    const cost = responseCostMicroUsd('claude-opus-5-5', 'claude-opus-5', {
      input_tokens: 1000,
      output_tokens: 1000,
      iterations: [
        { type: 'message', input_tokens: 1000, output_tokens: 200 },
        { type: 'fallback_message', input_tokens: 1000, output_tokens: 1000 },
      ],
    })
    // (1000 + 1000) x $5 + (200 + 1000) x $25
    expect(cost).toBe(40_000)
  })

  it('never reports less than the top-level usage', () => {
    const cost = responseCostMicroUsd('claude-sonnet-5-5', 'claude-sonnet-5-5', {
      input_tokens: 1000,
      output_tokens: 1000,
      iterations: [{ type: 'message', input_tokens: 10, output_tokens: 10 }],
    })
    expect(cost).toBe(12_000)
  })

  it('reserves the worst case: full output budget at the dearest possible rate', () => {
    // Opus 5.5 can fall back to Opus 5 ($5 / $25).
    expect(
      reservationMicroUsd(['claude-opus-5-5', 'claude-opus-5', 'claude-opus-4-8'], 12_000, 8_000)
    ).toBe(12_000 * 5 + 8_000 * 25)
    expect(reservationMicroUsd(['claude-haiku-5-5'], 1_500, 900)).toBe(Math.ceil(150 + 450))
  })

  it('reserves every attempt a refusal fallback can bill', () => {
    const oneAttempt = 12_000 * 5 + 8_000 * 25
    expect(
      reservationMicroUsd(['claude-opus-5-5', 'claude-opus-5', 'claude-opus-4-8'], 12_000, 8_000, 2)
    ).toBe(2 * oneAttempt)
    // A fallback that bills two complete attempts is still inside the hold.
    const billed = responseCostMicroUsd('claude-opus-5-5', 'claude-opus-5', {
      input_tokens: 12_000,
      output_tokens: 8_000,
      iterations: [
        { type: 'message', input_tokens: 12_000, output_tokens: 8_000 },
        { type: 'fallback_message', input_tokens: 12_000, output_tokens: 8_000 },
      ],
    })
    expect(billed).toBeLessThanOrEqual(2 * oneAttempt)
  })
})
