'use client';

import { useEffect } from 'react';

import { useI18n } from '@/context/i18n-provider';
import { applyAnalyticsConsent, setAnalyticsUserProperties } from '@/lib/analytics';
import { onConsentChange, readConsent } from '@/lib/consent';

/** Runs analytics only for visitors who accepted it, and follows changes of mind. */
export function SiteAnalytics() {
  const { language } = useI18n();

  useEffect(() => {
    applyAnalyticsConsent(readConsent());
    return onConsentChange(applyAnalyticsConsent);
  }, []);

  useEffect(() => {
    void setAnalyticsUserProperties({
      app_language: language,
    });
  }, [language]);

  return null;
}
