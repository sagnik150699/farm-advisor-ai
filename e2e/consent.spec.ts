import { expect, test, type Page } from '@playwright/test';

import { waitForApp } from './helpers';

const GA_ID = 'G-90DGRJ5586';
const GA_FLAG = `ga-disable-${GA_ID}`;

/** Opens the home page as a first-time visitor and records every analytics request. */
async function firstVisit(page: Page): Promise<string[]> {
  const analytics: string[] = [];
  await page.route('https://www.googletagmanager.com/**', (route) => {
    analytics.push(route.request().url());
    return route.fulfill({ contentType: 'text/javascript', body: '' });
  });
  await page.route('https://*.google-analytics.com/**', (route) => {
    analytics.push(route.request().url());
    return route.fulfill({ status: 204, body: '' });
  });
  await page.goto('/');
  await waitForApp(page);
  return analytics;
}

test.describe('cookie notice', () => {
  test('shows Accept and Reject, and loads no analytics before a choice', async ({ page }) => {
    const analytics = await firstVisit(page);

    const notice = page.getByTestId('cookie-consent');
    await expect(notice).toBeVisible();
    await expect(notice.getByRole('button', { name: 'Accept' })).toBeVisible();
    await expect(notice.getByRole('button', { name: 'Reject' })).toBeVisible();
    await expect(notice.getByRole('link', { name: 'Privacy details' })).toHaveAttribute('href', '/privacy');

    expect(analytics).toEqual([]);
  });

  test('Reject keeps analytics off, now and on the next visit', async ({ page }) => {
    const analytics = await firstVisit(page);

    await page.getByTestId('cookie-consent').getByRole('button', { name: 'Reject' }).click();
    await expect(page.getByTestId('cookie-consent')).toBeHidden();

    await page.reload();
    await waitForApp(page);
    await expect(page.getByTestId('cookie-consent')).toBeHidden();

    // Using the site must not start analytics either.
    await page.getByPlaceholder('e.g., Tuscany').fill('Lyon');
    await page.getByPlaceholder('e.g., Tuscany').blur();
    await page.waitForTimeout(1500);

    expect(analytics).toEqual([]);
    expect(await page.evaluate((flag) => (window as unknown as Record<string, unknown>)[flag], GA_FLAG)).toBe(true);
  });

  test('Accept starts analytics, and switching to Reject later stops it', async ({ page }) => {
    const analytics = await firstVisit(page);

    await page.getByTestId('cookie-consent').getByRole('button', { name: 'Accept' }).click();
    await expect(page.getByTestId('cookie-consent')).toBeHidden();
    await expect.poll(() => analytics.some((url) => url.includes(`/gtag/js?id=${GA_ID}`))).toBe(true);
    expect(await page.evaluate((flag) => (window as unknown as Record<string, unknown>)[flag], GA_FLAG)).toBe(false);

    await page.getByRole('button', { name: 'Cookie settings' }).click();
    await expect(page.getByTestId('cookie-consent')).toBeVisible();
    await page.getByTestId('cookie-consent').getByRole('button', { name: 'Reject' }).click();

    expect(await page.evaluate((flag) => (window as unknown as Record<string, unknown>)[flag], GA_FLAG)).toBe(true);
    expect(await page.evaluate(() => window.localStorage.getItem('analytics-consent'))).toBe('denied');

    // The choice holds on the next visit: analytics is not started again.
    const before = analytics.length;
    await page.reload();
    await waitForApp(page);
    await page.waitForTimeout(1000);
    expect(analytics.length).toBe(before);
  });

  test('the footer links to the privacy page', async ({ page }) => {
    await firstVisit(page);
    await page.getByTestId('cookie-consent').getByRole('button', { name: 'Reject' }).click();
    await page.getByRole('contentinfo').getByRole('link', { name: 'Privacy', exact: true }).click();
    await expect(page).toHaveURL(/\/privacy$/);
  });
});
