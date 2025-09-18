
'use client';

import Link from 'next/link';
import { useI18n } from '@/context/i18n-provider';

export function Footer() {
  const { t } = useI18n();

  return (
    <footer className="w-full border-t border-border/40 py-4 px-4 md:px-6 mt-auto bg-card">
      <div className="container mx-auto text-center text-sm text-muted-foreground">
        <p>
          &copy; 2025{' '}
          <Link
            href="https://www.udemy.com/user/sagnik-bhattacharya-5/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-primary hover:underline underline-offset-4"
          >
            Sagnik Bhattacharya
          </Link>
          . {t('title')}™ All rights reserved.
        </p>
      </div>
    </footer>
  );
}
