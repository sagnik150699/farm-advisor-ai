import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const importPlaces = () => import('@/lib/places')

const fetchMock = vi.fn()

function answer(body: unknown, ok = true) {
  return { ok, json: async () => body } as Response
}

beforeEach(() => {
  // A fresh module per test: the lookups remember their answers for the visit.
  vi.resetModules()
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('formatPlace', () => {
  it('names a town with its state and country', async () => {
    const { formatPlace } = await importPlaces()
    expect(
      formatPlace({ city: 'Yogyakarta', state: 'Special Region of Yogyakarta', country: 'Indonesia' })
    ).toBe('Yogyakarta, Special Region of Yogyakarta, Indonesia')
  })

  it('falls back to the district when the spot has no town of its own', async () => {
    const { formatPlace } = await importPlaces()
    expect(
      formatPlace(
        { county: 'Baramati', state_district: 'Pune District', state: 'Maharashtra', country: 'India' },
        'Baramati'
      )
    ).toBe('Baramati, Maharashtra, India')
  })

  it('adds the district to a village, because village names repeat', async () => {
    const { formatPlace } = await importPlaces()
    expect(
      formatPlace({ village: 'Pimpli', county: 'Baramati', state: 'Maharashtra', country: 'India' })
    ).toBe('Pimpli, Baramati, Maharashtra, India')
  })

  it('keeps names in the script they arrive in', async () => {
    const { formatPlace } = await importPlaces()
    expect(formatPlace({ city: 'लखनऊ', state: 'उत्तर प्रदेश', country: 'भारत' })).toBe('लखनऊ, उत्तर प्रदेश, भारत')
  })

  it('does not repeat a name', async () => {
    const { formatPlace } = await importPlaces()
    expect(formatPlace({ city: 'Tokyo', state: 'Tokyo', country: 'Japan' })).toBe('Tokyo, Japan')
    expect(formatPlace({ city: 'Singapore', country: 'Singapore' })).toBe('Singapore')
  })

  it('uses the plain name when there is no address', async () => {
    const { formatPlace } = await importPlaces()
    expect(formatPlace(undefined, ' Somewhere ')).toBe('Somewhere')
    expect(formatPlace(undefined)).toBe('')
  })
})

describe('roundCoordinate', () => {
  it('keeps two decimals, about 1 km', async () => {
    const { roundCoordinate } = await importPlaces()
    expect(roundCoordinate(18.151234)).toBe(18.15)
    expect(roundCoordinate(74.577712)).toBe(74.58)
    expect(roundCoordinate(-7.8011945)).toBe(-7.8)
  })
})

describe('acceptLanguage', () => {
  it('asks for the page language first and English second', async () => {
    const { acceptLanguage } = await importPlaces()
    expect(acceptLanguage('hi')).toBe('hi,en')
    expect(acceptLanguage('en')).toBe('en')
    expect(acceptLanguage('en-IN')).toBe('en')
  })
})

describe('searchPlaces', () => {
  it('searches the whole world and returns short names with rounded coordinates', async () => {
    fetchMock.mockResolvedValue(
      answer([
        {
          place_id: 7,
          lat: '-1.2832533',
          lon: '36.8172449',
          name: 'Nairobi',
          display_name: 'Nairobi, Kenya',
          address: { city: 'Nairobi', state: 'Nairobi County', country: 'Kenya' },
        },
        { place_id: 8, display_name: 'No coordinates', lat: 'x', lon: 'y' },
        { place_id: 9, lat: '1', lon: '2' },
      ])
    )
    const { searchPlaces } = await importPlaces()

    const results = await searchPlaces('Nairobi', 'sw')

    expect(results).toEqual([
      { id: 7, label: 'Nairobi, Kenya', place: 'Nairobi, Nairobi County, Kenya', latitude: -1.28, longitude: 36.82 },
    ])
    const url = new URL(fetchMock.mock.calls[0][0] as string)
    expect(url.origin + url.pathname).toBe('https://nominatim.openstreetmap.org/search')
    expect(url.searchParams.get('q')).toBe('Nairobi')
    expect(url.searchParams.get('accept-language')).toBe('sw,en')
    expect(url.searchParams.has('countrycodes')).toBe(false)
  })

  it('returns nothing, without throwing, when the map service fails', async () => {
    const { searchPlaces } = await importPlaces()

    fetchMock.mockRejectedValueOnce(new Error('offline'))
    expect(await searchPlaces('Pune', 'en')).toEqual([])

    fetchMock.mockResolvedValueOnce(answer({ error: 'busy' }, false))
    expect(await searchPlaces('Pune', 'en')).toEqual([])

    fetchMock.mockResolvedValueOnce(answer({ error: 'not a list' }))
    expect(await searchPlaces('Nashik', 'en')).toEqual([])
  })

  it('asks the map service only once for the same text', async () => {
    fetchMock.mockResolvedValue(answer([]))
    const { searchPlaces } = await importPlaces()

    await searchPlaces('Hanoi', 'vi')
    await searchPlaces('Hanoi', 'vi')

    expect(fetchMock).toHaveBeenCalledTimes(1)
  })
})

describe('reverseGeocode', () => {
  it('names the place at a position', async () => {
    fetchMock.mockResolvedValue(
      answer({
        name: 'Baramati',
        address: { county: 'Baramati', state_district: 'Pune District', state: 'Maharashtra', country: 'India' },
      })
    )
    const { reverseGeocode } = await importPlaces()

    expect(await reverseGeocode(18.15, 74.58, 'en')).toBe('Baramati, Maharashtra, India')

    const url = new URL(fetchMock.mock.calls[0][0] as string)
    expect(url.pathname).toBe('/reverse')
    expect(url.searchParams.get('lat')).toBe('18.15')
    expect(url.searchParams.get('lon')).toBe('74.58')
    expect(url.searchParams.get('zoom')).toBe('12')
  })

  it('returns null when the position has no name or the service fails', async () => {
    const { reverseGeocode } = await importPlaces()

    // Open sea: the service answers with an error object and no address.
    fetchMock.mockResolvedValueOnce(answer({ error: 'Unable to geocode' }))
    expect(await reverseGeocode(0, -30, 'en')).toBeNull()

    fetchMock.mockRejectedValueOnce(new Error('offline'))
    expect(await reverseGeocode(10, 10, 'en')).toBeNull()
  })
})
