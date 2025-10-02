'use client';

import { useEffect } from 'react';
import { getAnalytics, isSupported } from 'firebase/analytics';

import { app } from '@/lib/firebase';

export function FirebaseAnalytics() {
  useEffect(() => {
    let isMounted = true;

    const initializeAnalytics = async () => {
      if (!isMounted) {
        return;
      }

      if (typeof window === 'undefined') {
        return;
      }

      try {
        const supported = await isSupported();

        if (supported) {
          getAnalytics(app);
        }
      } catch (error) {
        console.error('Failed to initialize Firebase Analytics', error);
      }
    };

    void initializeAnalytics();

    return () => {
      isMounted = false;
    };
  }, []);

  return null;
}
