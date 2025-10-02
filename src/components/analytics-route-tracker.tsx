'use client';

import { useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

import { firebaseConfig } from '@/lib/firebase';

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export function AnalyticsRouteTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams.toString();

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.gtag !== 'function') {
      return;
    }

    const pagePath = `${pathname}${search ? `?${search}` : ''}`;

    window.gtag('config', firebaseConfig.measurementId, {
      page_path: pagePath,
    });
  }, [pathname, search]);

  return null;
}
