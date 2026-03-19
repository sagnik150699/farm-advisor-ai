
import type {Metadata} from 'next';
import Script from 'next/script';
import { Suspense } from 'react';

import './globals.css';
import { Toaster } from "@/components/ui/toaster";
import { I18nProvider } from '@/context/i18n-provider';
import { Footer } from '@/components/footer';
import { translations } from '@/lib/i18n';
import { firebaseConfig } from '@/lib/firebase';
import { FirebaseAnalytics } from '@/components/firebase-analytics';
import { AnalyticsRouteTracker } from '@/components/analytics-route-tracker';

// This is a server-side function to generate metadata
export async function generateMetadata({ params }: { params: { lang: string } }): Promise<Metadata> {
  // Normally you'd get the lang from params, but here we'll default to 'en' as we don't have language in the URL path
  const lang = 'en'; // Or some logic to determine language
  const t = (key: string): string => {
      const keys = key.split('.');
      let result: any = translations[lang as keyof typeof translations];
      for (const k of keys) {
        result = result?.[k];
        if (result === undefined) {
          // Fallback to English if key not found
          let fallbackResult: any = translations['en'];
          for (const fk of keys) {
            fallbackResult = fallbackResult?.[fk];
          }
          return fallbackResult || key;
        }
      }
      return result || key;
  };

  const languageCodes = ['en', 'es', 'fr', 'de', 'it', 'pl', 'pt', 'uk', 'nl', 'da', 'sv', 'ro', 'bg', 'ca', 'fi', 'ga', 'et', 'hu'];
  const siteUrl = 'https://farmadvisorai.codingliquids.com';

  return {
    metadataBase: new URL(siteUrl),
    title: t('seo.title'),
    description: t('seo.description'),
    keywords: t('seo.keywords').split(', '),
    alternates: {
      canonical: siteUrl,
      languages: Object.fromEntries(
        languageCodes.map((code) => [code, siteUrl])
      ),
    },
    openGraph: {
      title: t('seo.og.title'),
      description: t('seo.og.description'),
      url: siteUrl,
      siteName: t('title'),
      images: [
        {
          url: '/og-image.png',
          width: 1200,
          height: 630,
        },
      ],
      locale: 'en_US',
      alternateLocale: languageCodes.filter(c => c !== 'en').map(c => `${c}_${c.toUpperCase()}`),
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: t('seo.twitter.title'),
      description: t('seo.twitter.description'),
      images: ['/og-image.png'],
    },
  };
}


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
