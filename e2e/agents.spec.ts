import { expect, test } from '@playwright/test';

const SITE = 'https://farmadvisorai.codingliquids.com';
const SEARCH = '/agent-search';

test.describe('Search for Agents', () => {
  test('every page tells agents where the search endpoint is', async ({ request }) => {
    for (const path of ['/', '/commercial-license', '/privacy', '/de']) {
      const html = await (await request.get(path)).text();
      expect(html, path).toContain('<meta name="agent:instructions"');
      expect(html, path).toContain(
        `<meta name="agent:endpoint" content="${SITE}/agent-search?q={query}"`
      );
      expect(html, path).toContain('<meta name="agent:method" content="GET"');
      expect(html, path).toContain('<meta name="agent:documentation"');
    }
  });

  test('a search returns the matching passages as Markdown', async ({ request }) => {
    const response = await request.get(`${SEARCH}?q=${encodeURIComponent('are weather and market prices live feeds')}`);
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toBe('text/markdown; charset=utf-8');
    expect(response.headers()['x-robots-tag']).toBe('noindex');

    const body = await response.text();
    expect(body.startsWith('---\nagent:\n')).toBe(true);
    // The FAQ answers this directly; the product reference follows it.
    expect(body).toContain('## 1. Are the weather and market prices live data?');
    expect(body).toContain(`Source: ${SITE}/faq`);
    expect(body).toContain('Weather And Market Context');
    expect(body).toContain(`Source: ${SITE}/
`);
    expect(body).toMatch(/Relevance: [01]\.\d{3}/);
  });

  test('the privacy page is in the index', async ({ request }) => {
    const body = await (await request.get(`${SEARCH}?q=${encodeURIComponent('read-aloud voice input microphone')}`)).text();
    expect(body).toContain(`Source: ${SITE}/privacy`);
  });

  test('the QUERY method and POST work with a plain-text question', async ({ request }) => {
    for (const method of ['QUERY', 'POST']) {
      const response = await request.fetch(SEARCH, {
        method,
        headers: { 'content-type': 'text/plain' },
        data: 'poly house farming',
      });
      expect(response.status(), method).toBe(200);
      expect(await response.text(), method).toContain('poly house');
    }
  });

  test('the standard address is a second door to the same search, and answers from this site only', async ({ request }) => {
    for (const path of [SEARCH, '/.well-known/search']) {
      const response = await request.get(`${path}?q=${encodeURIComponent('soil report')}`);
      expect(response.status(), path).toBe(200);
      const sources = [...(await response.text()).matchAll(/^Source: (\S+)/gm)].map((match) => match[1]);
      expect(sources.length, path).toBeGreaterThan(0);
      // Every result is a page of this site: never another site's content.
      for (const source of sources) expect(source, path).toMatch(/^https:\/\/farmadvisorai\.codingliquids\.com(\/|$)/);
    }
  });

  test('called without a question, it explains how to use it', async ({ request }) => {
    const body = await (await request.get(SEARCH)).text();
    expect(body).toContain('# Search Farm Advisor AI');
  });

  test("it never repeats the caller's words", async ({ request }) => {
    const body = await (
      await request.get(`${SEARCH}?q=${encodeURIComponent('zzqxprobe <img src=x onerror=alert(1)>')}`)
    ).text();
    expect(body).not.toContain('zzqxprobe');
    expect(body).not.toContain('onerror');
  });
});

test.describe('Markdown for agents', () => {
  for (const [path, heading] of [
    ['/', '# Farm Advisor AI Full AI Reference'],
    ['/commercial-license', '# Farm Advisor AI Commercial Licensing'],
    ['/privacy', '# Farm Advisor AI Privacy and Data Use'],
    ['/faq', '# Farm Advisor AI FAQ'],
  ]) {
    test(`${path} is served as Markdown when an agent asks for it`, async ({ request }) => {
      const response = await request.get(path, { headers: { accept: 'text/markdown' } });
      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toBe('text/markdown; charset=utf-8');
      expect(response.headers().link).toBe(`<${SITE}${path}>; rel="canonical"`);
      expect(response.headers().vary).toContain('Accept');

      const body = await response.text();
      expect(body.startsWith('---\nagent:\n')).toBe(true);
      expect(body).toContain(heading);
    });
  }

  test('a browser asking for HTML still gets HTML', async ({ request }) => {
    const response = await request.get('/privacy', { headers: { accept: 'text/html' } });
    expect(response.headers()['content-type']).toContain('text/html');
  });

  test('the Markdown twins are reachable directly', async ({ request }) => {
    for (const path of ['/index.md', '/commercial-license.md', '/privacy.md', '/faq.md']) {
      const response = await request.get(path);
      expect(response.status(), path).toBe(200);
      expect(response.headers()['content-type'], path).toBe('text/markdown; charset=utf-8');
    }
  });
});
