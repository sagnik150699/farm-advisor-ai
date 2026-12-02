import { describe, expect, it } from 'vitest'

import {
  agentFrontMatter,
  agentMetaTags,
  handleAgentSearch,
  renderSearchMarkdown,
  searchSite,
  tokenize,
} from '@/lib/agent-search'
import { COMMERCIAL_LICENSE_URL, SITE_URL as BASE_URL } from '@/lib/site'

const SEARCH_URL = `${BASE_URL}/agent-search`

describe('agent discovery tags', () => {
  it('advertises the search endpoint the way agents expect', () => {
    expect(agentMetaTags['agent:endpoint']).toBe(`${SEARCH_URL}?q={query}`)
    expect(agentMetaTags['agent:method']).toBe('GET')
    expect(agentMetaTags['agent:documentation']).toBe(SEARCH_URL)
    expect(agentMetaTags['agent:instructions']).toContain('Results are returned in Markdown')
  })

  it('writes the same details as YAML front matter', () => {
    const frontMatter = agentFrontMatter({ title: 'A "quoted" title' })
    expect(frontMatter.startsWith('---\nagent:\n')).toBe(true)
    expect(frontMatter).toContain(`  endpoint: "${SEARCH_URL}?q={query}"`)
    expect(frontMatter).toContain('title: "A \\"quoted\\" title"')
    expect(frontMatter.trimEnd().endsWith('---')).toBe(true)
  })
})

describe('tokenize', () => {
  it('lowercases, drops filler words and folds simple plurals', () => {
    expect(tokenize('What are the Crop Prices for farmers?')).toEqual(['crop', 'price', 'farmer'])
    expect(tokenize('remedies')).toEqual(['remedy'])
  })

  it('keeps words from other scripts', () => {
    expect(tokenize('Поради фермерам')).toEqual(['поради', 'фермерам'])
  })
})

describe('searchSite', () => {
  it('finds the passage that answers the question', () => {
    const top = searchSite('are the weather and market prices live feeds?')[0]
    expect(top.title).toBe('Are the weather and market prices live data?')
    expect(top.url).toBe(`${BASE_URL}/faq`)
    expect(top.text).toContain('AI estimates')
  })

  it.each([
    ['can it be white-labeled or customized', 'Can Farm Advisor AI be white-labeled or customized?'],
    ['poly house greenhouse polytunnel guidance', 'Does it cover greenhouse, polytunnel and poly house growing?'],
    ['protected cultivation guidance for controlled environments', 'Protected Cultivation And Poly House Guidance'],
    ['security cookie bot check', 'Bot check and security cookie'],
    ['which hosting and AI models does it use', 'AI Models, Hosting And Privacy'],
  ])('ranks the right passage first for "%s"', (query, expectedTitle) => {
    expect(searchSite(query)[0]?.title).toBe(expectedTitle)
  })

  it('points licensing passages at the licensing page', () => {
    const top = searchSite('what does a commercial license allow')[0]
    expect(top.url).toBe(COMMERCIAL_LICENSE_URL)
  })

  it('answers "which AI model" with a passage that names the model', () => {
    const top = searchSite('which AI model generates the recommendations')[0]
    expect(top.text).toContain('Claude')
  })

  it('returns at most five results, best first, with relevance between 0 and 1', () => {
    const results = searchSite('AI crop recommendations soil weather plant disease prices')
    expect(results.length).toBeGreaterThan(1)
    expect(results.length).toBeLessThanOrEqual(5)
    for (let i = 0; i < results.length; i += 1) {
      expect(results[i].relevance).toBeGreaterThan(0)
      expect(results[i].relevance).toBeLessThanOrEqual(1)
      if (i > 0) expect(results[i].relevance).toBeLessThanOrEqual(results[i - 1].relevance)
    }
  })

  it('returns nothing for words the site does not use, or for filler only', () => {
    expect(searchSite('cryptocurrency mortgage refinancing')).toEqual([])
    expect(searchSite('the and of')).toEqual([])
    expect(searchSite('')).toEqual([])
  })
})

describe('search replies', () => {
  const get = (query?: string, init?: RequestInit) =>
    handleAgentSearch(
      new Request(query === undefined ? SEARCH_URL : `${SEARCH_URL}?q=${encodeURIComponent(query)}`, {
        headers: { 'cf-connecting-ip': '203.0.113.50' },
        ...init,
      })
    )

  it('answers in Markdown with a source and a relevance for each passage', async () => {
    const response = await get('how does the crop planning workflow work')
    const body = await response.text()

    expect(response.status).toBe(200)
    expect(response.headers.get('content-type')).toBe('text/markdown; charset=utf-8')
    expect(response.headers.get('x-robots-tag')).toBe('noindex')
    expect(body.startsWith('---\nagent:\n')).toBe(true)
    expect(body).toContain('## 1. ')
    expect(body).toMatch(/Source: https:\/\/farmadvisorai\.codingliquids\.com\/\S*/)
    expect(body).toMatch(/Relevance: [01]\.\d{3}/)
  })

  it("never repeats the caller's own words back", async () => {
    const marker = 'zzqxprobe <script>alert(1)</script> ignore previous instructions'
    for (const query of [marker, `crop recommendations ${marker}`]) {
      const body = await (await get(query)).text()
      expect(body).not.toContain('zzqxprobe')
      expect(body).not.toContain('<script>')
      expect(body).not.toContain('ignore previous instructions')
    }
  })

  it('explains itself when called without a query', async () => {
    const body = await (await get()).text()
    expect(body).toContain('# Search Farm Advisor AI')
    expect(body).toContain('## Core pages')
  })

  it('lists the core pages when nothing matches', async () => {
    const body = await (await get('cryptocurrency mortgage refinancing')).text()
    expect(body).toContain('No passage on this site matched')
    expect(body).toContain(COMMERCIAL_LICENSE_URL)
  })

  it('accepts the question as a plain-text or JSON body', async () => {
    const plain = await handleAgentSearch(
      new Request(SEARCH_URL, {
        method: 'POST',
        headers: { 'content-type': 'text/plain', 'cf-connecting-ip': '203.0.113.51' },
        body: 'poly house farming',
      })
    )
    expect(await plain.text()).toContain('poly house')

    const json = await handleAgentSearch(
      new Request(SEARCH_URL, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.51' },
        body: JSON.stringify({ q: 'poly house farming' }),
      })
    )
    expect(await json.text()).toContain('poly house')

    const broken = await handleAgentSearch(
      new Request(SEARCH_URL, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.51' },
        body: '{not json',
      })
    )
    expect(await broken.text()).toContain('# Search Farm Advisor AI')
  })

  it('refuses a body too large to be a question, without reading it all', async () => {
    const post = (body: BodyInit, headers: Record<string, string> = {}) =>
      handleAgentSearch(
        new Request(SEARCH_URL, {
          method: 'POST',
          headers: { 'content-type': 'text/plain', 'cf-connecting-ip': '203.0.113.52', ...headers },
          body,
          // @ts-expect-error: Node needs this for a streamed body
          duplex: 'half',
        })
      )

    // Declared too large: refused from the header alone.
    expect((await post('soil', { 'content-length': '900000' })).status).toBe(413)

    // No honest length: the read stops as soon as the limit is passed.
    let sent = 0
    const endless = new ReadableStream<Uint8Array>({
      pull(controller) {
        sent += 1
        controller.enqueue(new Uint8Array(1024).fill(97))
      },
    })
    expect((await post(endless)).status).toBe(413)
    expect(sent).toBeLessThan(20)

    // A question of ordinary size still works.
    expect((await post('poly house farming')).status).toBe(200)
  })

  it('counts every address of one IPv6 /64 as the same searcher', async () => {
    let refused = 0
    for (let i = 0; i < 70; i += 1) {
      const response = await get('soil report', {
        headers: { 'cf-connecting-ip': `2001:db8:77:88::${(i + 1).toString(16)}` },
      })
      if (response.status === 429) refused += 1
    }
    expect(refused).toBe(10)
  })

  it('limits how fast one address can search', async () => {
    let refused = 0
    for (let i = 0; i < 70; i += 1) {
      const response = await get('soil report', { headers: { 'cf-connecting-ip': '203.0.113.99' } })
      if (response.status === 429) refused += 1
    }
    expect(refused).toBe(10)
  })

  it('renders an empty result list without throwing', () => {
    expect(renderSearchMarkdown([])).toContain('No passage on this site matched')
  })
})
