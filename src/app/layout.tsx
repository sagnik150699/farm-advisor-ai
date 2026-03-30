
import { headers } from 'next/headers';
import Script from 'next/script';
import { Suspense } from 'react';
import type { Metadata, Viewport } from 'next';

import './globals.css';
import { Toaster } from "@/components/ui/toaster";
import { I18nProvider } from '@/context/i18n-provider';
import { Footer } from '@/components/footer';
import { firebaseConfig } from '@/lib/firebase';
import { FirebaseAnalytics } from '@/components/firebase-analytics';
import { AnalyticsRouteTracker } from '@/components/analytics-route-tracker';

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
  const lang = headersList.get('x-lang') || 'en';

  return (
    <html lang={lang}>
      <head>
        <meta charSet="UTF-8" />
        <link rel="manifest" href="/manifest.json" />
      </head>
      <body className="font-body antialiased flex flex-col min-h-screen">
        <I18nProvider>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${firebaseConfig.measurementId}`}
            strategy="afterInteractive"
          />
          <Script id="firebase-analytics" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${firebaseConfig.measurementId}');
            `}
          </Script>
          <Suspense>
            <FirebaseAnalytics />
            <AnalyticsRouteTracker />
          </Suspense>
          <MainLayout>{children}</MainLayout>
          <Toaster />
          <Footer />
        </I18nProvider>
      </body>
    </html>
  );
}
