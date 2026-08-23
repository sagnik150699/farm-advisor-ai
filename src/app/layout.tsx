import type { Metadata, Viewport } from 'next';
import { DM_Sans, Space_Grotesk } from 'next/font/google';

import './globals.css';
import { languages } from '@/lib/i18n';

const bodyFont = DM_Sans({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
});

const headlineFont = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-headline',
  display: 'swap',
});

// Corrects <html lang> from the URL before first paint. The document is
// prerendered with lang="en" so that every route stays static; this keeps
// assistive technology on the right language without a per-request render.
const SET_DOCUMENT_LANG = `(function(){try{var c=${JSON.stringify(
  languages.map(({ value }) => value)
)};var s=location.pathname.split('/')[1];if(c.indexOf(s)>-1){document.documentElement.lang=s;}}catch(e){}})();`;

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#16a34a' },
    { media: '(prefers-color-scheme: dark)', color: '#15803d' },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL('https://farmadvisorai.codingliquids.com'),
  applicationName: 'Farm Advisor AI',
  authors: [{ name: 'Farm Advisor AI' }],
  creator: 'Farm Advisor AI',
  publisher: 'Farm Advisor AI',
  formatDetection: {
    telephone: false,
    email: false,
    address: false,
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Farm Advisor AI',
  },
  icons: {
    icon: '/favicon.ico',
  },
  category: 'agriculture',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta charSet="UTF-8" />
        <link rel="manifest" href="/manifest.json" />
        <script dangerouslySetInnerHTML={{ __html: SET_DOCUMENT_LANG }} />
      </head>
      <body className={`${bodyFont.variable} ${headlineFont.variable} font-body antialiased flex min-h-screen flex-col`}>
        {children}
      </body>
    </html>
  );
}
