
import { headers } from 'next/headers';
import { Suspense } from 'react';
import type { Metadata, Viewport } from 'next';
import { DM_Sans, Space_Grotesk } from 'next/font/google';

import './globals.css';
import { Toaster } from "@/components/ui/toaster";
import { I18nProvider } from '@/context/i18n-provider';
import { Footer } from '@/components/footer';
import { FirebaseAnalytics } from '@/components/firebase-analytics';
import { defaultLanguage, languages, type Language } from '@/lib/i18n';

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

const MainLayout = ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) => {
  return (
    <div className="flex-grow">
      {children}
    </div>
  )
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const headersList = await headers();
  const langHeader = headersList.get('x-lang');
  const lang = languages.some(({ value }) => value === langHeader)
    ? (langHeader as Language)
    : defaultLanguage;

  return (
    <html lang={lang}>
      <head>
        <meta charSet="UTF-8" />
        <link rel="manifest" href="/manifest.json" />
      </head>
      <body className={`${bodyFont.variable} ${headlineFont.variable} font-body antialiased flex min-h-screen flex-col`}>
        <I18nProvider initialLanguage={lang}>
          <Suspense>
            <FirebaseAnalytics />
          </Suspense>
          <MainLayout>{children}</MainLayout>
          <Toaster />
          <Footer />
        </I18nProvider>
      </body>
    </html>
  );
}
