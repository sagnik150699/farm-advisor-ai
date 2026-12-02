/**
 * Place lookups against OpenStreetMap Nominatim, called from the browser:
 * free, no key, and worldwide. Used for the suggestions under the location
 * field and for naming the spot when a farmer taps "Use My Location".
 *
 * Every call has a timeout and fails soft (empty list or null), so a slow or
 * unreachable map service never leaves the form hanging. Answers are kept for
 * the visit, so the same question is never sent twice.
 */

const NOMINATIM = 'https://nominatim.openstreetmap.org';
const TIMEOUT_MS = 8000;
const MAX_REMEMBERED = 60;

export type PlaceAddress = Partial<
  Record<
    | 'village'
    | 'hamlet'
    | 'town'
    | 'city'
    | 'municipality'
    | 'county'
    | 'district'
    | 'state_district'
    | 'state'
    | 'province'
    | 'region'
    | 'country',
    string
  >
>;

export type PlaceSuggestion = {
  id: number;
  /** Full name shown in the suggestion list. */
  label: string;
  /** Short name put into the form, e.g. "Baramati, Maharashtra, India". */
  place: string;
  latitude: number;
  longitude: number;
};

/**
 * Rounds a coordinate to two decimals (about 1 km). That is enough to name
 * the town and its climate, and it means a farmer's exact position never
 * leaves the device.
 */
export function roundCoordinate(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * A short, unambiguous place name: the settlement, its state or province, and
 * the country. A village also gets its district, because village names repeat
 * within a state. The country matters because the advisor is used in many
 * countries.
 */
export function formatPlace(address: PlaceAddress | undefined, fallbackName?: string): string {
  if (!address) return (fallbackName ?? '').trim();

  const village = address.village ?? address.hamlet;
  const town = address.town ?? address.city ?? address.municipality;
  const district = address.county ?? address.district ?? address.state_district;
  const settlement = village ?? town ?? district ?? fallbackName;
  const region = address.state ?? address.province ?? address.region ?? address.state_district;

  const parts: string[] = [];
  for (const part of [settlement, village ? (town ?? district) : undefined, region, address.country]) {
    const text = part?.trim();
    if (text && !parts.some((existing) => existing.toLowerCase() === text.toLowerCase())) {
      parts.push(text);
    }
  }
  return parts.join(', ');
}

/** "hi,en": the page language first, English as the fallback for places with no name in it. */
export function acceptLanguage(languageTag: string): string {
  return languageTag.toLowerCase().startsWith('en') ? 'en' : `${languageTag},en`;
}

const remembered = new Map<string, unknown>();

async function getJson<T>(url: string): Promise<T | null> {
  if (remembered.has(url)) return remembered.get(url) as T;

  // AbortController with a timer, not AbortSignal.timeout: older phone
  // browsers do not have the latter.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) return null;
    const body = (await response.json()) as T;
    if (remembered.size >= MAX_REMEMBERED) {
      const oldest = remembered.keys().next().value;
      if (oldest !== undefined) remembered.delete(oldest);
    }
    remembered.set(url, body);
    return body;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

type NominatimResult = {
  place_id?: number;
  name?: string;
  display_name?: string;
  lat?: string;
  lon?: string;
  address?: PlaceAddress;
};

/** Names the place at a pair of coordinates, or null if the lookup fails. */
export async function reverseGeocode(
  latitude: number,
  longitude: number,
  languageTag: string
): Promise<string | null> {
  const query = new URLSearchParams({
    lat: String(latitude),
    lon: String(longitude),
    format: 'jsonv2',
    // Town level: specific enough for farm advice, and a name the advisor knows.
    zoom: '12',
    addressdetails: '1',
    'accept-language': acceptLanguage(languageTag),
  });
  const result = await getJson<NominatimResult>(`${NOMINATIM}/reverse?${query}`);
  const place = formatPlace(result?.address, result?.name);
  return place || null;
}

/** Suggestions for a typed place name, anywhere in the world. */
export async function searchPlaces(text: string, languageTag: string): Promise<PlaceSuggestion[]> {
  const query = new URLSearchParams({
    q: text,
    format: 'jsonv2',
    addressdetails: '1',
    limit: '6',
    'accept-language': acceptLanguage(languageTag),
  });
  const results = await getJson<NominatimResult[]>(`${NOMINATIM}/search?${query}`);
  if (!Array.isArray(results)) return [];

  const suggestions: PlaceSuggestion[] = [];
  const seen = new Set<string>();
  for (const result of results) {
    const latitude = Number(result.lat);
    const longitude = Number(result.lon);
    const label = result.display_name?.trim();
    if (!label || !Number.isFinite(latitude) || !Number.isFinite(longitude)) continue;
    const place = formatPlace(result.address, result.name) || label.split(',').slice(0, 2).join(',').trim();
    // The list shows the short name, so two results with the same one would look identical.
    if (seen.has(place.toLowerCase())) continue;
    seen.add(place.toLowerCase());
    suggestions.push({
      id: result.place_id ?? suggestions.length,
      label,
      place,
      latitude: roundCoordinate(latitude),
      longitude: roundCoordinate(longitude),
    });
  }
  return suggestions;
}
