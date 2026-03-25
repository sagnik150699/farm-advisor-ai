
import Script from 'next/script';
import { Suspense } from 'react';

import './globals.css';
import { Toaster } from "@/components/ui/toaster";
import { I18nProvider } from '@/context/i18n-provider';
import { Footer } from '@/components/footer';
import { firebaseConfig } from '@/lib/firebase';
import { FirebaseAnalytics } from '@/components/firebase-analytics';
import { AnalyticsRouteTracker } from '@/components/analytics-route-tracker';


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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <meta charSet="UTF-8" />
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
