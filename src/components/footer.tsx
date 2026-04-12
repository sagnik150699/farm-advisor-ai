'use client';

import Link from 'next/link';
import { useI18n } from '@/context/i18n-provider';
import { MotionReveal } from '@/components/motion/motion-primitives';
import { getLocalizedHref } from '@/lib/localized-href';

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
            . {t('title')} All rights reserved.
          </p>
          <p className="text-center sm:text-right">
            Need this for your organization?{' '}
            <Link
              href={getLocalizedHref('/commercial-license', language)}
              className="font-medium text-primary hover:underline underline-offset-4 transition-colors hover:text-primary/80"
            >
              Review commercial licensing &rarr;
            </Link>
          </p>
        </div>
      </MotionReveal>
    </footer>
  );
}
