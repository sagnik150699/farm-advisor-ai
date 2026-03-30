'use client';

import { useEffect } from 'react';

import { useI18n } from '@/context/i18n-provider';
import {
  getFirebaseAnalytics,
  setAnalyticsUserProperties,
} from '@/lib/analytics';

export function FirebaseAnalytics() {
  const { language } = useI18n();

  useEffect(() => {
    void getFirebaseAnalytics();
  }, []);

  useEffect(() => {
    void setAnalyticsUserProperties({
      app_language: language,
    });
  }, [language]);

  return null;
}
