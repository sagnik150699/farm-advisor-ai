// Smoke test of the DEPLOYED site with real services: the Turnstile bot check,
// the Claude API, the budget database and the map service. It detects a
// location, searches for a place in another country and asks for one crop
// recommendation, so each run costs about one US cent.
//
//   node e2e/tools/live-smoke.mjs [url] [--owner-pass] [--chrome] [--debug]
//
// Turnstile refuses automated browsers, which is its job. So for an unattended
// check the owner can pass --owner-pass: the script signs a ten-minute human
// pass with HUMAN_PASS_SECRET from the git-ignored .dev.vars, exactly as the
// server would after a solved challenge. Everything behind the bot check then
// runs for real. Without the secret this mode cannot work.
//
// --chrome drives the installed Google Chrome in a window placed off-screen.
import { createHash, createHmac } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';

// The same rule the server uses to decide what counts as one visitor.
import { addressScope } from '../../src/lib/address.ts';

/** Must match SITE_ID in src/lib/site.ts: the pass is signed for this site only. */
const SITE_ID = 'farm-advisor-ai';

const args = process.argv.slice(2);
const url = args.find((arg) => arg.startsWith('http')) ?? 'https://farmadvisorai.codingliquids.com';
const useChrome = args.includes('--chrome');

const browser = await chromium.launch(
  useChrome
    ? { channel: 'chrome', headless: false, args: ['--window-position=-32000,-32000', '--window-size=1366,900'] }
    : {}
);
// The browser reports a position in Toulouse, France, with the permission
// already given, so "Use My Location" works without a prompt.
const context = await browser.newContext({
  viewport: { width: 1366, height: 900 },
  permissions: ['geolocation'],
  geolocation: { latitude: 43.6047, longitude: 1.4442 },
});
await context.addInitScript(() => window.localStorage.setItem('analytics-consent', 'denied'));
const page = await context.newPage();

const log = (step, detail) => console.log(`${step.padEnd(24)} ${detail}`);
let failed = false;

// With --debug, print what the browser itself complained about.
if (args.includes('--debug')) {
  page.on('console', (message) => {
    if (message.type() === 'error') log('console error', message.text().slice(0, 220));
  });
  page.on('requestfailed', (request) =>
    log('request failed', `${request.method()} ${request.url().slice(0, 110)} ${request.failure()?.errorText ?? ''}`)
  );
  page.on('response', (response) => {
    const address = response.url();
    if (response.request().method() === 'POST' || address.includes('turnstile')) {
      log('response', `${response.status()} ${response.request().method()} ${address.slice(0, 110)}`);
    }
  });
}
const toastText = async () =>
  (await page.locator('[role="status"], [data-radix-toast-announce-exclude], li[role="status"]').allInnerTexts())
    .join(' | ')
    .replace(/\s+/g, ' ')
    .slice(0, 160);

try {
  if (args.includes('--owner-pass')) {
    const vars = readFileSync(path.resolve(import.meta.dirname, '../../.dev.vars'), 'utf8');
    const secret = /^HUMAN_PASS_SECRET=(.+)$/m.exec(vars)?.[1]?.trim();
    if (!secret) throw new Error('HUMAN_PASS_SECRET is missing from .dev.vars');

    // The pass is bound to the visitor address Cloudflare sees for this browser.
    await page.goto(new URL('/robots.txt', url).href);
    const trace = await page.evaluate(() => fetch('/cdn-cgi/trace').then((response) => response.text()));
    const ip = /^ip=(.+)$/m.exec(trace)?.[1]?.trim();
    if (!ip) throw new Error('Could not read the visitor address from /cdn-cgi/trace');

    const subject = createHash('sha256').update(`${secret}|${addressScope(ip)}`).digest('hex').slice(0, 32);
    const expires = Math.floor(Date.now() / 1000) + 600;
    const signature = createHmac('sha256', secret)
      .update(`${SITE_ID}.${expires}.${subject}`)
      .digest('base64url');
    await context.addCookies([
      {
        name: '__Host-human_pass',
        value: `${expires}.${signature}`,
        url: new URL('/', url).href,
        httpOnly: true,
        secure: true,
        sameSite: 'Strict',
      },
    ]);
    await context.addInitScript(
      (expiresAt) => window.sessionStorage.setItem('human-pass-expires-at', String(expiresAt)),
      expires * 1000
    );
    log('owner pass', 'signed locally for this browser, valid ten minutes');
  }

  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60_000 });
  await page.waitForFunction(() => {
    const field = document.querySelector('form input');
    return Boolean(field) && Object.keys(field).some((key) => key.startsWith('__reactProps$'));
  }, null, { timeout: 60_000 });
  log('page', 'loaded and interactive');

  const location = page.getByPlaceholder('e.g., Tuscany');
  const selects = page.locator('button[role="combobox"]');

  // The first feature call runs the bot check. The map service names the
  // detected position; the model adds the climate and the soil guess.
  await page.getByRole('button', { name: 'Use My Location' }).first().click();
  await page
    .waitForFunction(() => Boolean(document.querySelector('form input')?.value), null, { timeout: 90_000 })
    .catch(() => {});
  const detected = await location.inputValue();
  log('my location', detected ? detected : `not filled (${await toastText()})`);
  if (!/France/.test(detected)) {
    failed = true;
    await location.fill('Toulouse, France');
    await location.blur();
  }

  const soil = selects.first();
  await page
    .waitForFunction(
      () => {
        const box = document.querySelector('button[role="combobox"]');
        return box && !/Select a soil type/.test(box.textContent ?? '');
      },
      null,
      { timeout: 90_000 }
    )
    .catch(() => {});
  const soilText = ((await soil.textContent()) ?? '').trim();
  const cookies = await context.cookies(url);
  const pass = cookies.some((cookie) => cookie.name === '__Host-human_pass' && cookie.httpOnly && cookie.secure);
  log('bot check', pass ? 'passed, security cookie set (HttpOnly, Secure)' : 'NO security cookie');
  log('soil guess', /Select a soil type/.test(soilText) ? `not filled (${await toastText()})` : soilText);
  if (!pass || /Select a soil type/.test(soilText)) failed = true;

  if (!failed) {
    log('climate', ((await selects.nth(1).textContent()) ?? '').trim());

    // Place suggestions, for a place in another country.
    await location.fill('Sevilla');
    const suggestion = page.getByRole('option').first();
    const offered = await suggestion.waitFor({ timeout: 30_000 }).then(() => true).catch(() => false);
    if (offered) await suggestion.click();
    const chosen = await location.inputValue();
    log('place search', offered ? chosen : 'NO SUGGESTIONS');
    if (!/Spain|España/.test(chosen)) failed = true;
  }

  if (!failed) {
    const weather = page.locator('div.card-hover-glow').filter({ hasText: 'Weather Report' }).last();
    await weather.getByText(/°|℃/).first().waitFor({ timeout: 60_000 }).catch(() => {});
    log('weather card', ((await weather.innerText()).replace(/\s+/g, ' ')).slice(0, 150));

    const prices = page.locator('div.card-hover-glow').filter({ hasText: 'Market Prices' }).last();
    await prices.getByRole('row').nth(1).waitFor({ timeout: 60_000 }).catch(() => {});
    log('market prices', `${Math.max(0, (await prices.getByRole('row').count()) - 1)} rows; first: ${(await prices.getByRole('row').nth(1).innerText().catch(() => '')).replace(/\s+/g, ' ')}`);

    // The climate is normally filled in by now; choose one only if it is not.
    if (/Select weather patterns/.test((await selects.nth(1).textContent()) ?? '')) {
      await selects.nth(1).click();
      await page.getByRole('option', { name: 'Mediterranean', exact: true }).click();
    }
    const crops = page.locator('div.card-hover-glow').filter({ hasText: 'Crop Recommendations' }).last();
    await crops.getByRole('button', { name: 'Get Recommendations' }).click();
    const answered = await crops
      .getByText('Our Recommendation:')
      .waitFor({ timeout: 120_000 })
      .then(() => true)
      .catch(() => false);
    if (answered) {
      const text = (await crops.locator('p.whitespace-pre-wrap').first().innerText()).replace(/\s+/g, ' ');
      log('crop recommendation', `${text.length} characters: ${text.slice(0, 170)}...`);
    } else {
      failed = true;
      log('crop recommendation', `NO ANSWER (${await toastText()})`);
    }
  }
} catch (error) {
  failed = true;
  log('error', String(error).slice(0, 300));
} finally {
  await browser.close();
}

console.log(failed ? 'RESULT: FAILED' : 'RESULT: OK');
process.exit(failed ? 1 : 0);
