'use client';

import {
  getAnalytics,
  initializeAnalytics,
  isSupported,
  logEvent,
  setUserProperties,
  type Analytics,
} from 'firebase/analytics';

import { app, firebaseConfig } from '@/lib/firebase';

type AnalyticsPrimitive = string | number | boolean | null | undefined;
type AnalyticsParams = Record<string, AnalyticsPrimitive>;

let analyticsPromise: Promise<Analytics | null> | null = null;

function sanitizeParamKey(key: string) {
  return key.replace(/[^a-zA-Z0-9_]/g, '_').slice(0, 40) || 'param';
}

function sanitizeParamValue(value: AnalyticsPrimitive) {
  if (typeof value === 'string') {
    const normalized = value.trim();
    return normalized ? normalized.slice(0, 300) : undefined;
  }

  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : undefined;
  }

  if (typeof value === 'boolean') {
    return value;
  }

  return undefined;
}

function buildAnalyticsParams(params: AnalyticsParams = {}) {
  const sanitized: Record<string, string | number | boolean> = {};

  for (const [key, value] of Object.entries(params)) {
    const normalizedValue = sanitizeParamValue(value);

    if (normalizedValue === undefined) {
      continue;
    }

    sanitized[sanitizeParamKey(key)] = normalizedValue;
  }

  if (process.env.NODE_ENV !== 'production') {
    sanitized.debug_mode = true;
  }

  return sanitized;
}

async function createAnalyticsInstance() {
  if (typeof window === 'undefined' || !firebaseConfig.measurementId) {
    return null;
  }

  try {
    const supported = await isSupported();

    if (!supported) {
      return null;
    }

    return initializeAnalytics(app, {
      config: {
        send_page_view: false,
        debug_mode: process.env.NODE_ENV !== 'production',
      },
    });
  } catch (error) {
    if (error instanceof Error && /already-initialized/i.test(error.message)) {
      return getAnalytics(app);
    }

    console.error('Failed to initialize Firebase Analytics', error);
    return null;
  }
}

export async function getFirebaseAnalytics() {
  analyticsPromise ??= createAnalyticsInstance();
  return analyticsPromise;
}

export async function trackAnalyticsEvent(
  eventName: string,
  params: AnalyticsParams = {}
) {
  try {
    const analytics = await getFirebaseAnalytics();

    if (!analytics) {
      return false;
    }

    logEvent(analytics, eventName, buildAnalyticsParams(params));
    return true;
  } catch (error) {
    console.error(`Failed to log analytics event "${eventName}"`, error);
    return false;
  }
}

export async function trackPageView(pagePath: string) {
  if (typeof window === 'undefined') {
    return false;
  }

  const analytics = await getFirebaseAnalytics();

  if (!analytics) {
    return false;
  }

  logEvent(
    analytics,
    'page_view',
    buildAnalyticsParams({
      page_location: new URL(pagePath, window.location.origin).toString(),
      page_path: pagePath,
      page_title: document.title,
    })
  );

  return true;
}

export async function setAnalyticsUserProperties(
  properties: AnalyticsParams = {}
) {
  try {
    const analytics = await getFirebaseAnalytics();

    if (!analytics) {
      return false;
    }

    setUserProperties(analytics, buildAnalyticsParams(properties));
    return true;
  } catch (error) {
    console.error('Failed to set analytics user properties', error);
    return false;
  }
}

export function getFileAnalyticsDetails(file: File) {
  const extension = file.name.includes('.')
    ? file.name.split('.').pop()?.toLowerCase()
    : undefined;

  return {
    file_ext: extension || 'unknown',
    file_type: file.type || 'unknown',
    size_kb: Math.round(file.size / 1024),
  };
}
