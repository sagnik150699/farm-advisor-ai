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
 * Cookie notice: one short line with equal Accept and Reject buttons, kept
 * small so it does not cover the page. It appears until the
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
      data-testid="cookie-consent"
      className="fixed inset-x-0 bottom-0 z-50 p-2 md:p-3"
    >
      <div className="glass-panel mx-auto flex max-w-2xl flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-2xl border border-border bg-background/95 px-4 py-2.5 shadow-lg backdrop-blur">
        {/* One short line: what the choice is about, and where the details are. */}
        <p id="cookie-consent-title" className="text-sm text-foreground">
          <span className="font-semibold">{t('cookieConsent.title')}</span>
          <span className="text-muted-foreground">: Google Analytics. </span>
          <Link href="/privacy" className="font-medium text-primary underline underline-offset-4">
            {t('cookieConsent.privacyLink')}
          </Link>
        </p>
        <div className="ml-auto flex shrink-0 gap-2">
          <Button size="sm" variant="outline" onClick={() => choose('denied')}>
            {t('cookieConsent.reject')}
          </Button>
          <Button size="sm" onClick={() => choose('granted')}>
            {t('cookieConsent.accept')}
          </Button>
        </div>
      </div>
    </div>
  );
}
