// Takes full-page screenshots of a page at desktop and phone size, for
// checking the layout by eye.
//
//   node e2e/tools/screenshots.mjs <url> <output-dir> <label> [--answered]
//
// --answered opens the page as a visitor who has already answered the cookie
// notice, so the notice is not in the picture.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { chromium, devices } from '@playwright/test';

const [url, outputDir, label, flag] = process.argv.slice(2);
if (!url || !outputDir || !label) {
  console.error('usage: screenshots.mjs <url> <output-dir> <label> [--answered]');
  process.exit(2);
}
mkdirSync(outputDir, { recursive: true });

const sizes = {
  desktop: { viewport: { width: 1440, height: 900 } },
  mobile: { ...devices['Pixel 7'], deviceScaleFactor: 1 },
};

const browser = await chromium.launch();
for (const [name, options] of Object.entries(sizes)) {
  const context = await browser.newContext(options);
  if (flag === '--answered') {
    await context.addInitScript(() => window.localStorage.setItem('analytics-consent', 'denied'));
  }
  const page = await context.newPage();
  await page.goto(url, { waitUntil: 'networkidle', timeout: 60_000 }).catch(() => {});
  // Let entrance animations finish and scroll-revealed sections appear.
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 600) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 120));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(800);
  const file = path.join(outputDir, `${label}-${name}.png`);
  await page.screenshot({ path: file, fullPage: true });
  console.log(file);
  await context.close();
}
await browser.close();
