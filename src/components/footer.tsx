'use client';

import Link from 'next/link';
import { useI18n } from '@/context/i18n-provider';

export function Footer() {
  const { t } = useI18n();

  return (
    <footer className="w-full border-t border-border/40 py-4 px-4 md:px-6 mt-auto bg-card">
      <div className="container mx-auto flex flex-col items-center gap-2 text-sm text-muted-foreground sm:flex-row sm:justify-between">
        <p>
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
        <p>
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
