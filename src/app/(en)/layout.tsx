import type { Metadata, Viewport } from 'next';

import '../globals.css';
import { bodyClassName } from '../fonts';
import { sharedMetadata, sharedViewport } from '../shared-metadata';

export const viewport: Viewport = sharedViewport;
export const metadata: Metadata = sharedMetadata;

/**
 * Root layout of the English pages. The other languages have their own root
 * layout in ../[lang], so every page is prerendered with its own <html lang>.
 * Keep both free of headers(), cookies() and searchParams: any of them would
 * stop the pages from being prerendered.
 */
export default function EnglishRootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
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
