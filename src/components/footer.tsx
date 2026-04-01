'use client';

import Link from 'next/link';
import { useI18n } from '@/context/i18n-provider';

export function Footer() {
  const { t } = useI18n();

  return (
    <footer className="section-shell mt-auto pb-6 pt-2">
      <div className="glass-panel flex flex-col items-center gap-3 rounded-[1.75rem] px-6 py-5 text-sm text-muted-foreground sm:flex-row sm:justify-between">
        <p className="text-center sm:text-left">
          &copy; 2026{' '}
          <Link
            href="https://sagnikbhattacharya.com"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-primary hover:underline underline-offset-4"
          >
            Sagnik Bhattacharya
          </Link>
          . {t('title')} All rights reserved.
        </p>
        <p className="text-center sm:text-right">
          Want to deploy this for your company?{' '}
          <Link
            href="https://sagnikbhattacharya.com/contact"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-primary hover:underline underline-offset-4"
          >
            Get a commercial license &rarr;
          </Link>
        </p>
      </div>
    </footer>
  );
}
