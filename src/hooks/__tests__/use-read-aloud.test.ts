import { describe, expect, it } from 'vitest'

import { chunkText, pickVoice } from '@/lib/speech'

const LIMIT = 200

describe('chunkText', () => {
  it('returns a single chunk for text under the limit', () => {
    const text = 'Hello world, this is a short answer.'
    expect(chunkText(text)).toEqual([text])
  })

  it('returns no chunks for empty/whitespace-only text', () => {
    expect(chunkText('   ')).toEqual([])
    expect(chunkText('')).toEqual([])
  })

  it('splits long text into chunks that never exceed the limit', () => {
    const sentence = 'The quick brown fox jumps over the lazy dog. '
    const text = sentence.repeat(400)
    const chunks = chunkText(text)

    expect(chunks.length).toBeGreaterThan(1)
    for (const chunk of chunks) {
      expect(chunk.length).toBeLessThanOrEqual(LIMIT)
    }
  })

  it('preserves all non-whitespace content across chunks (no silent drops)', () => {
    const sentence = 'The quick brown fox jumps over the lazy dog. '
    const text = sentence.repeat(400)
    const chunks = chunkText(text)

    const stripWhitespace = (s: string) => s.replace(/\s+/g, '')
    expect(stripWhitespace(chunks.join(''))).toEqual(stripWhitespace(text))
  })

  it('preserves content for text with no natural break points', () => {
    const text = 'a'.repeat(9000)
    const chunks = chunkText(text)

    expect(chunks.length).toBeGreaterThan(1)
    for (const chunk of chunks) {
      expect(chunk.length).toBeLessThanOrEqual(LIMIT)
    }
    expect(chunks.join('')).toEqual(text)
  })

  it('breaks at sentence ends where it can', () => {
    const sentence = 'Gleba wymaga wapnowania przed siewem. '
    const chunks = chunkText(sentence.repeat(20))

    expect(chunks.length).toBeGreaterThan(1)
    for (const chunk of chunks) {
      expect(chunk.endsWith('.')).toBe(true)
    }
  })
})

describe('pickVoice', () => {
  const voice = (lang: string) => ({ lang, name: lang }) as SpeechSynthesisVoice

  it('prefers an exact match for the language and region', () => {
    const voices = [voice('pt-BR'), voice('pt-PT'), voice('en-US')]
    expect(pickVoice(voices, 'pt')?.lang).toBe('pt-PT')
  })

  it('falls back to another region of the same language', () => {
    const voices = [voice('en-US'), voice('es-MX')]
    expect(pickVoice(voices, 'es')?.lang).toBe('es-MX')
    expect(pickVoice(voices, 'en')?.lang).toBe('en-US')
  })

  it('accepts underscore-style tags some browsers report', () => {
    expect(pickVoice([voice('uk_UA')], 'uk')?.lang).toBe('uk_UA')
  })

  it('falls back to the closest related voice when the device has none for the language', () => {
    const voices = [voice('en-US'), voice('it-IT'), voice('es-ES')]
    expect(pickVoice(voices, 'ro')?.lang).toBe('it-IT')
    expect(pickVoice(voices, 'ca')?.lang).toBe('es-ES')
    expect(pickVoice([voice('en-US'), voice('fi-FI')], 'et')?.lang).toBe('fi-FI')
    // Its own voice always wins over a relative.
    expect(pickVoice([voice('it-IT'), voice('ro-RO')], 'ro')?.lang).toBe('ro-RO')
  })

  it('returns nothing rather than a voice for an unrelated language', () => {
    const voices = [voice('en-US'), voice('de-DE')]
    expect(pickVoice(voices, 'ga')).toBeUndefined()
    expect(pickVoice(voices, 'et')).toBeUndefined()
  })
})
