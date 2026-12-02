import path from 'node:path';
import { expect, test } from '@playwright/test';

import { card, chooseOption, mockRequests, openApp, resetMock, setLocation } from './helpers';

const fixtures = path.join(import.meta.dirname, 'fixtures');

// These tests use up shared allowances, so they run in order, after everything else.
test.describe.configure({ mode: 'serial' });

test.beforeEach(async ({ request }) => {
  await resetMock(request);
});

test('a report with far too many pages is refused before it is paid for', async ({ page, request }) => {
  await openApp(page);
  await setLocation(page, 'Rennes, Brittany');

  const complete = card(page, 'Complete Agricultural Recommendations');
  await page.locator('#report-upload').setInputFiles({
    name: 'huge-report.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.alloc(900_000, 65),
  });
  await complete.getByRole('button', { name: 'Get Recommendations' }).click();

  await expect(page.getByText(/This file is too large for the AI to read\./).first()).toBeVisible();

  const sent = (await mockRequests(request)).filter((entry) => entry.blockTypes.includes('document'));
  expect(sent.map((entry) => entry.path)).toEqual(['count_tokens']);
});

test('one visitor gets a daily number of photo diagnoses, then a clear message', async ({ page, request }) => {
  await openApp(page);
  const pest = card(page, 'Pest & Disease ID');
  await page.locator('#file-upload').setInputFiles(path.join(fixtures, 'leaf.png'));
  await expect(pest.getByRole('img', { name: 'Plant image to crop' })).toBeVisible();

  const diagnose = pest.getByRole('button', { name: 'Diagnose Plant' });
  const limit = page.getByText("You have reached today's limit for this feature.").first();

  // An old diagnosis fades out while the next one loads, so what is on screen
  // cannot say whether an attempt succeeded. Each attempt waits for the
  // server's answer; the successes are the photo calls that reached the model.
  let refused = false;
  for (let attempt = 0; attempt < 14 && !refused; attempt += 1) {
    const answered = page.waitForResponse((response) => response.request().method() === 'POST');
    await diagnose.click();
    await answered;
    await expect(diagnose).toBeEnabled();
    refused = await limit.isVisible();
  }
  await expect(limit).toBeVisible();

  const succeeded = (await mockRequests(request)).filter((entry) => entry.blockTypes.includes('image')).length;
  expect(succeeded).toBeGreaterThan(0);
  expect(succeeded).toBeLessThanOrEqual(10);

  // A refused attempt leaves no stale diagnosis behind.
  await expect(pest.getByText('E2E diagnosis: early blight on a tomato leaf.')).toHaveCount(0);
});

test("once the month's budget is spent, the AI stops and says so", async ({ page, request }) => {
  await openApp(page);
  await chooseOption(page, 'Select weather patterns', 'Mild, Wet Winter');
  const crops = card(page, 'Crop Recommendations');

  // This call is allowed, and the stand-in reports it as hugely expensive.
  await setLocation(page, 'E2E-EXPENSIVE');
  await expect(page.getByRole('combobox').filter({ hasText: 'Black (Chernozem)' })).toBeVisible();
  await crops.getByRole('button', { name: 'Get Recommendations' }).click();
  await expect(crops.getByText('Our Recommendation:')).toBeVisible();

  // Every later AI call is refused without reaching the model.
  await resetMock(request);
  await crops.getByRole('button', { name: 'Get Recommendations' }).click();
  await expect(page.getByText('The AI advisor has used up its allowance for this month.').first()).toBeVisible();

  const reached = (await mockRequests(request)).filter((entry) => entry.text.includes('<farm_details>'));
  expect(reached).toEqual([]);
});
