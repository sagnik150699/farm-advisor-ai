import path from 'node:path';
import { expect, test } from '@playwright/test';

import { card, chooseOption, mockRequests, openApp, resetMock, setLocation, waitForApp } from './helpers';

const fixtures = path.join(import.meta.dirname, 'fixtures');

test.beforeEach(async ({ request }) => {
  await resetMock(request);
});

test.describe('the advisor, from a click to the answer on screen', () => {
  test('crop recommendation, then a follow-up question', async ({ page, request }) => {
    await openApp(page);
    await setLocation(page, 'Lyon, Rhône');

    // Leaving the location field suggests a soil type on its own.
    await expect(page.getByRole('combobox').filter({ hasText: 'Black (Chernozem)' })).toBeVisible();
    await chooseOption(page, 'Select weather patterns', 'Mild, Wet Winter');

    const crops = card(page, 'Crop Recommendations');
    await crops.getByRole('button', { name: 'Get Recommendations' }).click();

    await expect(crops.getByText('Our Recommendation:')).toBeVisible();
    await expect(crops.getByText('E2E introduction for this farm.')).toBeVisible();
    await expect(crops.getByText(/Sunflower/)).toBeVisible();
    await expect(crops.getByText(/E2E disclaimer: consult a local expert\./)).toBeVisible();

    await crops.getByPlaceholder('Ask about these recommendations...').fill('How often should I water?');
    await crops.getByPlaceholder('Ask about these recommendations...').press('Enter');
    await expect(crops.getByText('E2E follow-up answer: water twice a week.')).toBeVisible();

    const sent = await mockRequests(request);
    // The run must use the stand-in key, never the real one from .dev.vars.
    expect(sent.filter((entry) => !entry.keyOk).map((entry) => entry.keyShape)).toEqual([]);

    const recommendation = sent.find((entry) => entry.text.includes('Soil type: Black'));
    expect(recommendation).toMatchObject({
      model: 'claude-sonnet-5-5',
      effort: 'low',
      fallbacks: 'default',
      structured: true,
      thinking: null,
    });
    expect(recommendation?.beta).toContain('server-side-fallback-2026-07-01');
    expect(recommendation?.text).toContain('<farm_details>');
    expect(recommendation?.text).toContain('Location: Lyon, Rhône');
    expect(recommendation?.text).toContain('Weather pattern: Mild Winter');
    expect(recommendation?.system).toContain('agricultural advisor');
    expect(recommendation?.system).toContain('poly house');

    const followUp = sent.find((entry) => entry.text.includes('How often should I water?'));
    expect(followUp).toMatchObject({ model: 'claude-sonnet-5-5', structured: false });
    expect(followUp?.text).toContain('<question>');
  });

  test('weather and market prices fill in for the location, on the cheapest model', async ({ page, request }) => {
    await openApp(page);
    await setLocation(page, 'Bordeaux, Gironde');

    const weather = card(page, 'Weather Report');
    await expect(weather.getByText('24°C')).toBeVisible();
    await expect(weather.getByText('55%')).toBeVisible();
    await expect(weather.getByText('Seasonal estimate: dry and mild.')).toBeVisible();

    const prices = card(page, 'Market Prices');
    await expect(prices.getByRole('cell', { name: 'Onion' })).toBeVisible();
    await expect(prices.getByRole('cell', { name: '≈ €0.90/kg' })).toBeVisible();
    await expect(prices.getByRole('row')).toHaveCount(6);

    const lookups = (await mockRequests(request)).filter((entry) => entry.text.includes('Bordeaux'));
    expect(lookups.length).toBeGreaterThanOrEqual(3);
    for (const lookup of lookups) {
      expect(lookup).toMatchObject({
        model: 'claude-haiku-5-5',
        effort: 'low',
        thinking: 'disabled',
        fallbacks: null,
      });
      // The small lookups never ask for a refusal fallback (Haiku has none).
      expect(lookup.beta ?? '').not.toContain('server-side-fallback');
      expect(lookup.text).toContain('<location>');
    }
  });

  test('typing a place asks for the weather once, not once per keystroke', async ({ page, request }) => {
    await openApp(page);
    await page.getByPlaceholder('e.g., Tuscany').pressSequentially('Valencia', { delay: 40 });
    await expect(card(page, 'Weather Report').getByText('24°C')).toBeVisible();

    const weatherCalls = (await mockRequests(request)).filter(
      (entry) => entry.system?.includes('weather card') ?? false
    );
    expect(weatherCalls.map((entry) => entry.text)).toEqual(['<location>\nValencia\n</location>']);
  });

  test('a lookup is answered from the shared cache the second time', async ({ page, request }) => {
    await openApp(page);
    await setLocation(page, 'Toulouse, Occitanie');
    await expect(card(page, 'Weather Report').getByText('24°C')).toBeVisible();
    await expect(card(page, 'Market Prices').getByRole('cell', { name: 'Onion' })).toBeVisible();
    const first = (await mockRequests(request)).filter((entry) => entry.text.includes('Toulouse')).length;

    await page.reload();
    await waitForApp(page);
    await setLocation(page, 'Toulouse, Occitanie');
    await expect(card(page, 'Weather Report').getByText('24°C')).toBeVisible();
    await expect(card(page, 'Market Prices').getByRole('cell', { name: 'Onion' })).toBeVisible();
    const second = (await mockRequests(request)).filter((entry) => entry.text.includes('Toulouse')).length;

    expect(first).toBeGreaterThan(0);
    expect(second).toBe(first);
  });

  test('a plant photo is diagnosed, with remedies and buy links', async ({ page, request }) => {
    await openApp(page);

    const pest = card(page, 'Pest & Disease ID');
    await page.locator('#file-upload').setInputFiles(path.join(fixtures, 'leaf.png'));
    await expect(pest.getByRole('img', { name: 'Plant image to crop' })).toBeVisible();
    await pest.getByRole('button', { name: 'Diagnose Plant' }).click();

    await expect(pest.getByText('E2E diagnosis: early blight on a tomato leaf.')).toBeVisible();
    await expect(pest.getByText('E2E organic remedy: spray neem oil weekly.')).toBeVisible();
    await expect(pest.getByText('E2E inorganic remedy: apply a copper fungicide.')).toBeVisible();
    await expect(pest.getByText('E2E diagnosis disclaimer.')).toBeVisible();

    // The buy link is built by the server from the product name, never written by the model.
    const buyLinks = pest.getByRole('link', { name: /Buy Now/ });
    await expect(buyLinks).toHaveCount(2);
    await expect(buyLinks.first()).toHaveAttribute('href', 'https://www.amazon.com/s?k=Neem%20Oil%20Concentrate');

    const diagnosis = (await mockRequests(request)).find((entry) => entry.blockTypes.includes('image'));
    expect(diagnosis).toMatchObject({
      model: 'claude-opus-5-5',
      effort: 'medium',
      fallbacks: 'default',
      structured: true,
      blockTypes: ['image', 'text'],
    });
    expect(diagnosis?.mediaTypes[0]).toMatch(/^image\/(jpeg|png)$/);

    await pest.getByPlaceholder('Ask a follow-up question...').first().fill('Is neem oil safe for bees?');
    await pest.getByPlaceholder('Ask a follow-up question...').first().press('Enter');
    await expect(pest.getByText('E2E follow-up answer: water twice a week.')).toBeVisible();
  });

  test('a soil report is read and turned into a full recommendation', async ({ page, request }) => {
    await openApp(page);
    await setLocation(page, 'Nantes, Loire-Atlantique');

    const complete = card(page, 'Complete Agricultural Recommendations');
    await page.locator('#report-upload').setInputFiles(path.join(fixtures, 'soil-report.pdf'));
    await expect(complete.getByText('soil-report.pdf')).toBeVisible();
    await complete.getByRole('button', { name: 'Get Recommendations' }).click();

    await expect(complete.getByText(/E2E soil plan: grow wheat, then field beans\./)).toBeVisible();
    await expect(complete.getByText(/E2E soil disclaimer\./)).toBeVisible();

    const sent = (await mockRequests(request)).filter((entry) => entry.blockTypes.includes('document'));
    // The report is measured first (free), then sent once.
    expect(sent.map((entry) => entry.path)).toEqual(['count_tokens', 'messages']);
    expect(sent[1]).toMatchObject({
      model: 'claude-opus-5-5',
      blockTypes: ['document', 'text'],
      mediaTypes: ['application/pdf'],
    });
    expect(sent[1].text).toContain('Location: Nantes, Loire-Atlantique');
    expect(sent[1].system).toContain('Poly house farming option');
  });

  test('a model refusal or outage becomes a plain error message, not a broken page', async ({ page }) => {
    await openApp(page);

    await setLocation(page, 'E2E-REFUSAL');
    await expect(page.getByRole('combobox').filter({ hasText: 'Black (Chernozem)' })).toBeVisible();
    await chooseOption(page, 'Select weather patterns', 'Mild, Wet Winter');
    const crops = card(page, 'Crop Recommendations');
    await crops.getByRole('button', { name: 'Get Recommendations' }).click();
    await expect(
      page.getByText('Failed to get crop recommendations. Please check your connection or try again later.').first()
    ).toBeVisible();
    await expect(crops.getByText('Our Recommendation:')).toBeHidden();

    await setLocation(page, 'E2E-ERROR');
    await crops.getByRole('button', { name: 'Get Recommendations' }).click();
    await expect(
      page.getByText('Failed to get crop recommendations. Please check your connection or try again later.').first()
    ).toBeVisible();
    await expect(crops.getByRole('button', { name: 'Get Recommendations' })).toBeEnabled();
  });

  test('the advisor works on a language page and asks the model for that language', async ({ page, request }) => {
    await openApp(page, '/pl');
    await expect(page.locator('html')).toHaveAttribute('lang', 'pl');

    const input = page.locator('form input').first();
    await input.fill('Kraków');
    await input.blur();

    await expect
      .poll(async () => (await mockRequests(request)).some((entry) => entry.system?.includes('Polish') ?? false), {
        timeout: 20_000,
      })
      .toBe(true);
  });
});
