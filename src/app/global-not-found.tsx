import type { Metadata } from 'next';

import './globals.css';
import { bodyClassName } from './fonts';
import { NotFoundContent } from '@/components/not-found-content';
import { SITE_NAME } from '@/lib/site';

export const metadata: Metadata = {
  title: `Page not found | ${SITE_NAME}`,
  robots: { index: false, follow: true },
};

/**
 * Answers, with HTTP 404, for every address that matches no route at all. It
 * carries its own document because no layout applies to such an address.
 */
export default function GlobalNotFound() {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={bodyClassName}>
        <NotFoundContent />
      </body>
    </html>
  );
}
