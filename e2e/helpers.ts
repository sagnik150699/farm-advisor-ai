import { expect, type APIRequestContext, type Page, type Route } from '@playwright/test';

const MOCK = 'http://127.0.0.1:9134';

export type MockRequest = {
  path: 'messages' | 'count_tokens';
  keyOk: boolean;
  keyShape: string;
  beta: string | null;
  model: string | null;
  maxTokens: number | null;
  effort: string | null;
  thinking: string | null;
  fallbacks: unknown;
  structured: boolean;
  blockTypes: string[];
  mediaTypes: string[];
  system: string | null;
  text: string;
};

export async function resetMock(request: APIRequestContext): Promise<void> {
  await request.get(`${MOCK}/__reset`);
}

export async function mockRequests(request: APIRequestContext): Promise<MockRequest[]> {
  return (await (await request.get(`${MOCK}/__requests`)).json()) as MockRequest[];
}

/**
 * Opens the app as a visitor who has already answered the cookie notice, with
 * the outside services the page would call (place search, analytics,
 * placeholder images) cut off. A test about locations passes `places` to play
 * the map service itself.
 */
export async function openApp(
  page: Page,
  path = '/',
  options: { places?: (route: Route, url: URL) => Promise<void> | void } = {}
): Promise<void> {
  await page.addInitScript(() => window.localStorage.setItem('analytics-consent', 'denied'));
  await page.route('https://nominatim.openstreetmap.org/**', (route) =>
    options.places ? options.places(route, new URL(route.request().url())) : route.fulfill({ json: [] })
  );
  await page.route('https://www.googletagmanager.com/**', (route) => route.abort());
  await page.route('https://placehold.co/**', (route) => route.abort());
  await page.goto(path);
  await waitForApp(page);
}

/**
 * Waits until React has taken over the server-rendered page. Typing into a
 * field before that point is lost when the page hydrates.
 */
export async function waitForApp(page: Page): Promise<void> {
  await expect(page.locator('form input').first()).toBeVisible();
  await page.waitForFunction(() => {
    const field = document.querySelector('form input');
    return Boolean(field) && Object.keys(field as object).some((key) => key.startsWith('__reactProps$'));
  });
}

/** A card on the home page, found by its title. */
export function card(page: Page, title: string) {
  return page
    .locator('div.card-hover-glow')
    .filter({ has: page.getByText(title, { exact: true }) })
    .last();
}

export async function setLocation(page: Page, location: string): Promise<void> {
  const input = page.getByPlaceholder('e.g., Tuscany');
  await input.fill(location);
  await input.blur();
}

export async function chooseOption(page: Page, placeholderOrValue: string, option: string): Promise<void> {
  await page.getByRole('combobox').filter({ hasText: placeholderOrValue }).first().click();
  await page.getByRole('option', { name: option, exact: true }).click();
}
