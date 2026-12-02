import { expect, test } from '@playwright/test';

const SITE = 'https://farmadvisorai.codingliquids.com';
const PAGES = ['/', '/commercial-license', '/privacy', '/faq', '/de', '/uk', '/fr/commercial-license'];

test.describe('public pages', () => {
  for (const path of PAGES) {
    test(`${path} is a complete HTML page`, async ({ request }) => {
      const response = await request.get(path);
      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toContain('text/html');

      const html = await response.text();
      expect(html).toMatch(/<title>[^<]+<\/title>/);
      expect(html).toMatch(/<meta name="description" content="[^"]{50,}"/);
      expect(html).toContain('rel="canonical"');
    });
  }

  test('every page is served with its own language in the HTML', async ({ page, request }) => {
    // Crawlers and screen readers read <html lang> from the served page, without running a script.
    for (const [path, lang] of [['/', 'en'], ['/faq', 'en'], ['/de', 'de'], ['/uk/commercial-license', 'uk']]) {
      expect(await (await request.get(path)).text(), path).toMatch(new RegExp(`<html[^>]*lang="${lang}"`));
    }
    await page.goto('/de');
    await expect(page.locator('html')).toHaveAttribute('lang', 'de');
    await page.goto('/uk/commercial-license');
    await expect(page.locator('html')).toHaveAttribute('lang', 'uk');
  });

  test('an address that does not exist answers 404 with a real page', async ({ request }) => {
    for (const path of ['/no-such-page', '/no/such/page', '/de/no-such-page', '/privacy/extra']) {
      const response = await request.get(path, { maxRedirects: 0 });
      expect(response.status(), path).toBe(404);
      expect(await response.text(), path).toContain('This page doesn');
    }
  });

  test('old ?lang= and /en links redirect permanently', async ({ request }) => {
    const lang = await request.get('/?lang=de', { maxRedirects: 0 });
    expect(lang.status()).toBe(308);
    expect(new URL(lang.headers().location, 'http://localhost').pathname).toBe('/de');

    const english = await request.get('/en/commercial-license', { maxRedirects: 0 });
    expect(english.status()).toBe(308);
    expect(new URL(english.headers().location, 'http://localhost').pathname).toBe('/commercial-license');

    expect((await request.get('/nope')).status()).toBe(404);
  });

  test('every page is sent with the security headers', async ({ request }) => {
    for (const path of ['/', '/commercial-license', '/privacy', '/de']) {
      const headers = (await request.get(path)).headers();
      expect(headers['strict-transport-security']).toContain('max-age=63072000');
      expect(headers['x-content-type-options']).toBe('nosniff');
      expect(headers['x-frame-options']).toBe('DENY');
      expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
      expect(headers['permissions-policy']).toContain('geolocation=(self)');

      const csp = headers['content-security-policy'];
      expect(csp).toContain("default-src 'self'");
      expect(csp).toContain("frame-ancestors 'none'");
      expect(csp).toContain("object-src 'none'");
      expect(csp).toContain('https://challenges.cloudflare.com');
    }
  });

  test('crawlers get plain pages: no bot check and no cookie notice in the HTML', async ({ request }) => {
    const html = await (await request.get('/')).text();
    expect(html).not.toContain('turnstile/v0/api.js');
    expect(html).not.toContain('data-testid="cookie-consent"');
    expect(html).not.toContain('googletagmanager.com/gtag');
    expect(html).toContain('application/ld+json');
  });

  test('robots.txt allows crawling and points to the sitemap', async ({ request }) => {
    const robots = await (await request.get('/robots.txt')).text();
    expect(robots).toMatch(/Allow: \//);
    expect(robots).toContain(`Sitemap: ${SITE}/sitemap.xml`);
  });

  test('sitemap lists every language of both pages, the FAQ, the privacy page and the llms files', async ({ request }) => {
    const sitemap = await (await request.get('/sitemap.xml')).text();
    expect(sitemap.match(/<url>/g)).toHaveLength(18 * 2 + 4);
    for (const path of ['', '/de', '/commercial-license', '/fr/commercial-license', '/privacy', '/faq', '/llms.txt']) {
      expect(sitemap).toContain(`<loc>${SITE}${path}</loc>`);
    }
  });

  test('the FAQ shows its questions and gives them to search engines as structured data', async ({ page }) => {
    await page.goto('/faq');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Farm Advisor AI FAQ');
    await expect(page.getByRole('heading', { level: 2, name: 'Can I find a plant disease from a photo?' })).toBeVisible();

    const data = JSON.parse((await page.locator('script[type="application/ld+json"]').first().textContent()) ?? '{}');
    expect(data['@type']).toBe('FAQPage');
    expect(data.mainEntity).toHaveLength(await page.getByRole('heading', { level: 2 }).count());
    expect(data.mainEntity[0].acceptedAnswer.text.length).toBeGreaterThan(50);
  });

  test('the privacy page explains the data flows', async ({ page }) => {
    await page.goto('/privacy');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Farm Advisor AI Privacy and Data Use');
    await expect(page.getByRole('heading', { name: 'Bot check and security cookie' })).toBeVisible();
    await expect(page.getByText(/Anthropic's Claude models/)).toBeVisible();
  });

  test('llms files and the social image are served', async ({ request }) => {
    const llms = await request.get('/llms.txt');
    expect(llms.status()).toBe(200);
    expect(await llms.text()).toContain('# Farm Advisor AI');

    const full = await (await request.get('/llms-full.txt')).text();
    expect(full).toContain('## AI Models, Hosting And Privacy');
    expect(full).not.toMatch(/Gemini|Genkit|Firebase/);

    const image = await request.get('/og-image.png');
    expect(image.status()).toBe(200);
    expect(image.headers()['content-type']).toContain('image/png');
  });
});
