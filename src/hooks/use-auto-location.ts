'use client';

import { useCallback, useState } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import type { CropRecFormType } from '@/app/HomeClient';
import { useI18n } from '@/context/i18n-provider';
import { useToast } from '@/hooks/use-toast';
import { trackAnalyticsEvent } from '@/lib/analytics';
import { handleGuessSoilType, handleLocationDetails } from '@/lib/client-actions';
import { getHtmlLang } from '@/lib/i18n';
import { reverseGeocode, roundCoordinate } from '@/lib/places';

// A position up to ten minutes old is fine: a farm does not move.
const POSITION_MAX_AGE_MS = 10 * 60 * 1000;
/** First try: the quick network-based fix. */
const QUICK_FIX: PositionOptions = { enableHighAccuracy: false, timeout: 10_000, maximumAge: POSITION_MAX_AGE_MS };
/** Second try: the device's GPS, which works without a data connection but takes longer. */
const GPS_FIX: PositionOptions = { enableHighAccuracy: true, timeout: 20_000, maximumAge: POSITION_MAX_AGE_MS };

const PERMISSION_DENIED = 1;
const TIMEOUT = 3;

function readPosition(options: PositionOptions): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject, options);
  });
}

/**
 * Reads the device position. A refusal is final; a quick fix that times out
 * or is unavailable (common on a weak rural connection) gets one more try
 * with GPS.
 */
async function currentPosition(): Promise<GeolocationPosition> {
  try {
    return await readPosition(QUICK_FIX);
  } catch (error) {
    if ((error as GeolocationPositionError)?.code === PERMISSION_DENIED) throw error;
    return readPosition(GPS_FIX);
  }
}

// The place the soil type was last suggested for. Leaving the location field
// again without changing it then neither repeats the lookup nor replaces a
// soil type the farmer picked.
let soilSuggestedFor = '';

const placeKey = (location: string) => location.trim().toLowerCase();

/** Marks a place as already having its soil type, e.g. a form restored from the last visit. */
export function rememberSoilLocation(location: string): void {
  soilSuggestedFor = placeKey(location);
}

interface LocateOptions {
  /** No error messages: for a fill the visitor did not ask for. */
  silent?: boolean;
}

/**
 * Detects the user's location and fills the crop form: the place name, the
 * weather pattern and a suggested soil type.
 */
export function useAutoLocation(form: UseFormReturn<CropRecFormType>) {
  const { t, language } = useI18n();
  const { toast } = useToast();
  const [loadingLocation, setLoadingLocation] = useState(false);

  const guessSoilType = useCallback(async (location: string) => {
    const wanted = placeKey(location);
    if (!wanted || wanted === soilSuggestedFor) return;
    soilSuggestedFor = wanted;
    // A failed lookup may be tried again for the same place.
    const forget = () => {
      if (soilSuggestedFor === wanted) soilSuggestedFor = '';
    };
    try {
      const response = await handleGuessSoilType({ location });
      if (response.success && response.data) {
        const soilType = response.data.soilType;
        form.setValue('soilType', soilType, { shouldValidate: true });
        void trackAnalyticsEvent('soil_type_guess_success', {
          soil_type: soilType,
        });
        toast({
          title: t('soilTypeGuessed.title'),
          description: `${t('soilTypeGuessed.description')} ${t(`soilType.${soilType.toLowerCase().replace(/ and /g, 'And')}`)}`,
        });
      } else {
        forget();
        // No error toast: the soil suggestion is a convenience, not a requirement.
        console.warn('Failed to guess soil type:', response.error);
      }
    } catch (error) {
      forget();
      console.error('Exception in guessSoilType:', error);
    }
  }, [form, t, toast]);

  const locate = useCallback(async (options: LocateOptions = {}) => {
    const { silent = false } = options;
    void trackAnalyticsEvent('geolocation_requested');

    if (!navigator.geolocation) {
      void trackAnalyticsEvent('geolocation_failed', {
        reason: 'not_supported',
      });
      if (!silent) {
        toast({
          variant: 'destructive',
          title: t('geolocationNotSupported.title'),
          description: t('geolocationNotSupported.description'),
        });
      }
      return;
    }

    setLoadingLocation(true);

    let position: GeolocationPosition;
    try {
      position = await currentPosition();
    } catch (cause) {
      const code = (cause as GeolocationPositionError | undefined)?.code;
      console.error(`Geolocation error: Code ${code}, Message: ${(cause as GeolocationPositionError | undefined)?.message}`);
      let description = t('geolocationError.description');
      let reason = 'unknown';
      if (code === PERMISSION_DENIED) {
        description = t('geolocationError.permissionDenied');
        reason = 'permission_denied';
      } else if (code === TIMEOUT) {
        description = t('geolocationError.timeout');
        reason = 'timeout';
      }
      void trackAnalyticsEvent('geolocation_failed', { reason });
      if (!silent) {
        toast({
          variant: 'destructive',
          title: t('geolocationError.title'),
          description,
        });
      }
      setLoadingLocation(false);
      return;
    }

    // Only an approximate position (about 1 km) leaves the device.
    const latitude = roundCoordinate(position.coords.latitude);
    const longitude = roundCoordinate(position.coords.longitude);

    try {
      // A real map lookup names the spot. If it fails, the advisor names the
      // place itself as a fallback.
      const place = await reverseGeocode(latitude, longitude, getHtmlLang(language));
      const locationResponse = await handleLocationDetails({
        latitude,
        longitude,
        ...(place ? { place } : {}),
      });

      if (locationResponse.success && locationResponse.data) {
        // An unprompted fill never replaces what the visitor typed meanwhile.
        if (silent && form.getValues('location').trim()) return;

        const { location, weatherPatterns } = locationResponse.data;
        form.setValue('location', location, { shouldValidate: true });
        form.setValue('weatherPatterns', weatherPatterns, { shouldValidate: true });
        void trackAnalyticsEvent('geolocation_success', {
          location_chars: location.length,
        });
        toast({
          title: t('locationDetected.title'),
          description: t('locationDetected.description'),
        });
        await guessSoilType(location);
      } else {
        console.error('Geolocation API error:', locationResponse.error);
        void trackAnalyticsEvent('geolocation_failed', {
          reason: 'location_lookup_failed',
        });
        if (!silent) {
          toast({
            variant: 'destructive',
            title: t('error.title'),
            description: locationResponse.error || t('geolocationError.descriptionApi'),
          });
        }
      }
    } catch (apiError) {
      console.error('Geolocation API error:', apiError);
      void trackAnalyticsEvent('geolocation_failed', {
        reason: 'location_lookup_exception',
      });
      if (!silent) {
        toast({
          variant: 'destructive',
          title: t('error.title'),
          description: t('geolocationError.descriptionApi'),
        });
      }
    } finally {
      setLoadingLocation(false);
    }
  }, [form, guessSoilType, language, t, toast]);

  return { locate, guessSoilType, loadingLocation };
}
