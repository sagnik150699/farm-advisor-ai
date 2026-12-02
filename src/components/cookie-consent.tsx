'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { useI18n } from '@/context/i18n-provider';
import {
  onOpenCookieSettings,
  readConsent,
  writeConsent,
  type ConsentChoice,
} from '@/lib/consent';

/**
 * Cookie notice with equal Accept and Reject buttons. It appears until the
 * visitor chooses, and again from "Cookie settings" in the footer. Rendered
 * only in the browser, so crawlers and the static HTML never contain it.
 */
export function CookieConsent() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (readConsent() === null) setOpen(true);
    return onOpenCookieSettings(() => setOpen(true));
  }, []);

  if (!open) return null;

  const choose = (choice: ConsentChoice) => {
    writeConsent(choice);
    setOpen(false);
  };

  return (
    <div
      role="dialog"
      aria-labelledby="cookie-consent-title"
      aria-describedby="cookie-consent-message"
      data-testid="cookie-consent"
      className="fixed inset-x-0 bottom-0 z-50 p-3 md:p-4"
    >
      <div className="glass-panel mx-auto max-w-3xl rounded-[1.75rem] border border-border bg-background/95 p-4 shadow-xl backdrop-blur md:p-5">
        <h2 id="cookie-consent-title" className="text-base font-semibold text-foreground">
          {t('cookieConsent.title')}
        </h2>
        <p id="cookie-consent-message" className="mt-1 text-sm leading-6 text-muted-foreground">
          {t('cookieConsent.message')}{' '}
          <Link href="/privacy" className="font-medium text-primary underline underline-offset-4">
            {t('cookieConsent.privacyLink')}
          </Link>
        </p>
        <div className="mt-3 flex flex-wrap justify-end gap-2">
          <Button variant="outline" className="min-w-28" onClick={() => choose('denied')}>
            {t('cookieConsent.reject')}
          </Button>
          <Button className="min-w-28" onClick={() => choose('granted')}>
            {t('cookieConsent.accept')}
          </Button>
        </div>
      </div>
    </div>
  );
}
