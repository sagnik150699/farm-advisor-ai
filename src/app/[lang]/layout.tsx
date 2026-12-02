import type { Metadata, Viewport } from 'next';

import '../globals.css';
import { bodyClassName } from '../fonts';
import { defaultLanguage, isLanguage, languages } from '@/lib/i18n';
import { sharedMetadata, sharedViewport } from '../shared-metadata';

export const viewport: Viewport = sharedViewport;
export const metadata: Metadata = sharedMetadata;

export function generateStaticParams() {
  return languages
    .filter(({ value }) => value !== defaultLanguage)
    .map(({ value }) => ({ lang: value }));
}

/**
 * Root layout of the translated pages: each is prerendered with its own
 * <html lang>, which crawlers and screen readers read without running a
 * script. See ../(en)/layout.tsx for the English pages.
 */
export default async function LocalizedRootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;

  return (
    <html lang={isLanguage(lang) ? lang : defaultLanguage} suppressHydrationWarning>
      <head>
        <meta charSet="UTF-8" />
        <link rel="manifest" href="/manifest.json" />
      </head>
      <body className={bodyClassName}>
        {children}
      </body>
    </html>
  );
}
