import { expect, test, type Page, type Route } from '@playwright/test';

import { card, chooseOption, mockRequests, openApp, resetMock } from './helpers';

// Answers in the shape the map service (OpenStreetMap Nominatim) really gives.
const SEVILLE = {
  place_id: 201,
  lat: '37.3886303',
  lon: '-5.9953403',
  name: 'Seville',
  display_name: 'Seville, Andalusia, Spain',
  address: { city: 'Seville', state: 'Andalusia', country: 'Spain' },
};
const KRAKOW = {
  place_id: 202,
  lat: '50.0619474',
  lon: '19.9368564',
  name: 'Kraków',
  display_name: 'Kraków, Lesser Poland Voivodeship, Poland',
  address: { city: 'Kraków', state: 'Lesser Poland Voivodeship', country: 'Poland' },
};
const MUNICH = {
  place_id: 203,
  lat: '48.1371079',
  lon: '11.5753822',
  name: 'München',
  display_name: 'München, Bayern, Deutschland',
  address: { city: 'München', state: 'Bayern', country: 'Deutschland' },
};
const TOULOUSE = {
  place_id: 204,
  lat: '43.6',
  lon: '1.44',
  name: 'Toulouse',
  display_name: 'Toulouse, Haute-Garonne, Occitania, France',
  address: { city: 'Toulouse', county: 'Haute-Garonne', state: 'Occitania', country: 'France' },
};
const BOLOGNA = {
  place_id: 205,
  lat: '44.49',
  lon: '11.34',
  name: 'Bologna',
  display_name: 'Bologna, Emilia-Romagna, Italy',
  address: { city: 'Bologna', state: 'Emilia-Romagna', country: 'Italy' },
};

/** Plays the map service and remembers what it was asked. */
function mapService(answers: { search?: Record<string, object>; reverse?: object | 'down' }) {
  const asked: URL[] = [];
  const places = async (route: Route, url: URL) => {
    asked.push(url);
    if (url.pathname === '/reverse') {
      if (answers.reverse === 'down' || !answers.reverse) return route.abort();
      return route.fulfill({ json: answers.reverse });
    }
    const typed = url.searchParams.get('q') ?? '';
    const match = Object.entries(answers.search ?? {}).find(([start]) => typed.startsWith(start));
    return route.fulfill({ json: match ? [match[1]] : [] });
  };
  return { asked, places };
}

/** Replaces the browser's position reading, so a test can make it fail or be slow. */
async function fakePosition(page: Page, behaviour: 'refused' | 'slow-then-gps'): Promise<void> {
  await page.addInitScript((mode) => {
    const requests: boolean[] = [];
    Object.assign(window, { __positionRequests: requests });
    const failure = (code: number) =>
      ({ code, message: 'e2e', PERMISSION_DENIED: 1, POSITION_UNAVAILABLE: 2, TIMEOUT: 3 }) as GeolocationPositionError;
    Geolocation.prototype.getCurrentPosition = (onSuccess, onError, options) => {
      const gps = Boolean(options?.enableHighAccuracy);
      requests.push(gps);
      if (mode === 'refused') return onError?.(failure(1));
      if (!gps) return onError?.(failure(3));
      onSuccess({
        coords: { latitude: 44.494887, longitude: 11.342616, accuracy: 15 },
        timestamp: Date.now(),
      } as unknown as GeolocationPosition);
    };
  }, behaviour);
}

const positionRequests = (page: Page) =>
  page.evaluate(() => (window as unknown as { __positionRequests: boolean[] }).__positionRequests);

const locationField = (page: Page) => page.getByPlaceholder('e.g., Tuscany');
const filled = (page: Page, text: string) => page.locator('button[role="combobox"]').filter({ hasText: text });
const useMyLocation = (page: Page) =>
  card(page, 'Crop Recommendations').getByRole('button', { name: 'Use My Location' });

test.beforeEach(async ({ request }) => {
  await resetMock(request);
});

test.describe('typing a place', () => {
  test('suggestions come from the map service and fill the form', async ({ page, request }) => {
    const map = mapService({ search: { Sevil: SEVILLE } });
    await openApp(page, '/', { places: map.places });

    await locationField(page).fill('Sevil');
    await page.getByRole('option', { name: /Seville/ }).click();

    await expect(locationField(page)).toHaveValue('Seville, Andalusia, Spain');
    await expect(page.getByRole('option')).toHaveCount(0);
    // Choosing a place fills the climate and suggests a soil type.
    await expect(filled(page, 'Mild, Wet Winter')).toBeVisible();
    await expect(filled(page, 'Black (Chernozem)')).toBeVisible();

    const search = map.asked.find((url) => url.pathname === '/search');
    expect(search?.searchParams.get('q')).toBe('Sevil');
    expect(search?.searchParams.get('accept-language')).toBe('en');
    // Not limited to one country.
    expect(search?.searchParams.has('countrycodes')).toBe(false);

    // The map named the place; the model only picked the climate, on the cheapest tier.
    const climate = (await mockRequests(request)).find((entry) => entry.text.includes('<place>'));
    expect(climate).toMatchObject({ model: 'claude-haiku-5-5', thinking: 'disabled', structured: true });
    expect(climate?.text).toContain('Seville, Andalusia, Spain');
    expect(climate?.text).toContain('Latitude: 37.39\nLongitude: -6');
    // The place name travels as data in the user turn, never in the instructions.
    expect(climate?.system).not.toContain('Seville');
  });

  test('a soil type the farmer picked survives leaving the field again', async ({ page }) => {
    const map = mapService({ search: { Krak: KRAKOW } });
    await openApp(page, '/', { places: map.places });

    // Arrow keys and Enter choose a suggestion, without submitting the form.
    await locationField(page).fill('Krak');
    await expect(page.getByRole('option', { name: /Kraków/ })).toBeVisible();
    await locationField(page).press('ArrowDown');
    await locationField(page).press('Enter');
    await expect(locationField(page)).toHaveValue('Kraków, Lesser Poland Voivodeship, Poland');
    await expect(card(page, 'Crop Recommendations').getByText('Our Recommendation:')).toBeHidden();

    await expect(filled(page, 'Black (Chernozem)')).toBeVisible();
    await chooseOption(page, 'Black (Chernozem)', 'Loamy');

    await locationField(page).focus();
    await locationField(page).blur();
    await page.waitForTimeout(1500);
    await expect(filled(page, 'Loamy')).toBeVisible();
    await expect(filled(page, 'Black (Chernozem)')).toHaveCount(0);
  });

  test('place names are asked for in the language of the page', async ({ page }) => {
    const map = mapService({ search: { Münch: MUNICH } });
    await openApp(page, '/de', { places: map.places });

    await page.locator('form input').first().fill('München');
    await expect(page.getByRole('option', { name: /München/ })).toBeVisible();
    expect(map.asked.at(-1)?.searchParams.get('accept-language')).toBe('de-DE,en');
  });
});

test.describe('"Use My Location" with the permission given', () => {
  test.use({ permissions: ['geolocation'], geolocation: { latitude: 43.604652, longitude: 1.444209 } });

  test('the map service names the place, from an approximate position', async ({ page, request }) => {
    const map = mapService({ reverse: TOULOUSE });
    await openApp(page, '/', { places: map.places });

    await useMyLocation(page).click();

    await expect(locationField(page)).toHaveValue('Toulouse, Occitania, France', { timeout: 20_000 });
    await expect(filled(page, 'Mild, Wet Winter')).toBeVisible();
    await expect(filled(page, 'Black (Chernozem)')).toBeVisible();

    // Only a position rounded to about 1 km leaves the browser.
    const reverse = map.asked.find((url) => url.pathname === '/reverse');
    expect(reverse?.searchParams.get('lat')).toBe('43.6');
    expect(reverse?.searchParams.get('lon')).toBe('1.44');
    expect(reverse?.searchParams.get('zoom')).toBe('12');

    const sent = await mockRequests(request);
    const climate = sent.find((entry) => entry.text.includes('<place>'));
    expect(climate?.text).toContain('Toulouse, Occitania, France');
    expect(climate?.text).toContain('Latitude: 43.6\nLongitude: 1.44');
    expect(sent.filter((entry) => entry.text.includes('43.6046') || entry.text.includes('1.4442'))).toEqual([]);
  });
});

test.describe('"Use My Location" when the map service is down', () => {
  test.use({ permissions: ['geolocation'], geolocation: { latitude: 45.7612, longitude: 4.8341 } });

  test('the advisor names the place instead', async ({ page, request }) => {
    const map = mapService({ reverse: 'down' });
    await openApp(page, '/', { places: map.places });

    await useMyLocation(page).click();

    // The stand-in model's name for any coordinates.
    await expect(locationField(page)).toHaveValue('Lyon, Rhône', { timeout: 20_000 });
    await expect(filled(page, 'Mild, Wet Winter')).toBeVisible();
    await expect(filled(page, 'Black (Chernozem)')).toBeVisible();

    const naming = (await mockRequests(request)).find((entry) => entry.text.includes('Latitude: 45.76'));
    expect(naming?.text).toContain('Longitude: 4.83');
    expect(naming?.text).not.toContain('<place>');
    expect(naming?.system).toContain('place name');
  });
});

test.describe('"Use My Location" when the device struggles', () => {
  test('a quick fix that times out is tried again with GPS', async ({ page }) => {
    await fakePosition(page, 'slow-then-gps');
    const map = mapService({ reverse: BOLOGNA });
    await openApp(page, '/', { places: map.places });

    await useMyLocation(page).click();

    await expect(locationField(page)).toHaveValue('Bologna, Emilia-Romagna, Italy', { timeout: 20_000 });
    // Wait for the soil suggestion too, so no lookup is still under way when the test ends.
    await expect(filled(page, 'Black (Chernozem)')).toBeVisible();
    expect(await positionRequests(page)).toEqual([false, true]);
    expect(map.asked.find((url) => url.pathname === '/reverse')?.searchParams.get('lat')).toBe('44.49');
  });

  test('a refused permission is explained, and nothing is looked up', async ({ page, request }) => {
    await fakePosition(page, 'refused');
    const map = mapService({ reverse: BOLOGNA });
    await openApp(page, '/', { places: map.places });

    await useMyLocation(page).click();

    await expect(
      page.getByText('Location permission was denied. Please enable it in your browser settings.').first()
    ).toBeVisible();
    // A refusal is final: no second try, no map lookup, no model call.
    expect(await positionRequests(page)).toEqual([false]);
    expect(map.asked).toEqual([]);
    expect((await mockRequests(request)).filter((entry) => /Latitude|<place>/.test(entry.text))).toEqual([]);
    await expect(locationField(page)).toHaveValue('');
  });
});
