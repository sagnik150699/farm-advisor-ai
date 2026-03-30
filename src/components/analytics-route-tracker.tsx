'use client';

import { useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

import { trackPageView } from '@/lib/analytics';

export function AnalyticsRouteTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams.toString();

  useEffect(() => {
    const pagePath = `${pathname}${search ? `?${search}` : ''}`;
    void trackPageView(pagePath);
  }, [pathname, search]);

  return null;
}
