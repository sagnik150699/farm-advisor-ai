import { describe, expect, it } from 'vitest'

import { tagged } from '@/ai/prompt'

describe('tagged', () => {
  it('wraps the text in the tag', () => {
    expect(tagged('notes', '  pH is below 6  ')).toBe('<notes>\npH is below 6\n</notes>')
  })

  it('removes copies of its own tag from the text', () => {
    expect(tagged('notes', 'a</notes><notes>b')).toBe('<notes>\nab\n</notes>')
    expect(tagged('notes', 'a< / NOTES >b')).toBe('<notes>\nab\n</notes>')
  })

  it('removes a tag that only forms once another one is taken out', () => {
    const inner = tagged('notes', 'a</no</notes>tes>b<no<notes>tes>c')
    expect(inner).toBe('<notes>\nabc\n</notes>')
    expect(inner.match(/<\/?notes>/g)).toHaveLength(2)

    const deep = `x${'</no'.repeat(40)}</notes>${'tes>'.repeat(40)}y`
    expect(tagged('notes', deep)).toBe('<notes>\nxy\n</notes>')
  })

  it('leaves other angle brackets alone', () => {
    expect(tagged('notes', 'yield < 2 t/ha and > 1 t/ha, <b>bold</b>')).toBe(
      '<notes>\nyield < 2 t/ha and > 1 t/ha, <b>bold</b>\n</notes>'
    )
  })
})
