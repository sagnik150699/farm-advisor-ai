'use client';

import Link from 'next/link';
import { useI18n } from '@/context/i18n-provider';
import { languages } from '@/lib/i18n';
import { MotionReveal } from '@/components/motion/motion-primitives';
import { getLocalizedHref } from '@/lib/localized-href';
import { openCookieSettings } from '@/lib/consent';

export function Footer() {
  const { t, language } = useI18n();

  return (
    <footer className="section-shell mt-auto pb-6 pt-2">
      {/* animated divider */}
      <div className="section-divider mx-auto mb-6 w-3/4" />

      <MotionReveal delay={0.1}>
        <div className="glass-panel card-hover-glow flex flex-col items-center gap-3 rounded-[1.75rem] px-6 py-5 text-sm text-muted-foreground sm:flex-row sm:justify-between">
          <p className="text-center sm:text-left">
            &copy; 2026{' '}
            <Link
              href="https://sagnikbhattacharya.com"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-primary hover:underline underline-offset-4 transition-colors hover:text-primary/80"
            >
              Sagnik Bhattacharya
            </Link>
            . {t('title')} {t('footer.rightsReserved')}
          </p>
          <p className="text-center sm:text-right">
            {t('footer.orgPrompt')}{' '}
            <Link
              href={getLocalizedHref('/commercial-license', language)}
              className="font-medium text-primary hover:underline underline-offset-4 transition-colors hover:text-primary/80"
            >
              {t('footer.reviewLicensing')} &rarr;
            </Link>
            {' '}&middot;{' '}
            <Link
              href="/faq"
              className="font-medium text-primary hover:underline underline-offset-4 transition-colors hover:text-primary/80"
            >
              FAQ
            </Link>
            {' '}&middot;{' '}
            <Link
              href="/privacy"
              className="font-medium text-primary hover:underline underline-offset-4 transition-colors hover:text-primary/80"
            >
              {t('footer.privacy')}
            </Link>
            {' '}&middot;{' '}
            <button
              type="button"
              onClick={openCookieSettings}
              className="font-medium text-primary hover:underline underline-offset-4 transition-colors hover:text-primary/80"
            >
              {t('cookieConsent.settings')}
            </button>
          </p>
        </div>

        <nav
          aria-label="Language versions"
          className="mt-4 flex flex-wrap justify-center gap-x-3 gap-y-2 text-xs text-muted-foreground"
        >
          {languages.map((lang) => (
            <Link
              key={lang.value}
              href={getLocalizedHref('/', lang.value)}
              hrefLang={lang.value}
              aria-current={lang.value === language ? 'page' : undefined}
              className="font-medium transition-colors hover:text-primary hover:underline underline-offset-4"
            >
              {t(lang.labelKey)}
            </Link>
          ))}
        </nav>
      </MotionReveal>
    </footer>
  );
}
