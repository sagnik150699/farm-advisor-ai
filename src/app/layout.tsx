
import type {Metadata} from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster"
import { I18nProvider, useI18n } from '@/context/i18n-provider';
import { Footer } from '@/components/footer';
import { translations } from '@/lib/i18n';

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

  return {
    metadataBase: new URL('https://kisansalahkaar.codingliquids.com'),
    title: t('seo.title'),
    description: t('seo.description'),
    keywords: t('seo.keywords').split(', '),
    openGraph: {
      title: t('seo.og.title'),
      description: t('seo.og.description'),
      url: 'https://kisansalahkaar.codingliquids.com',
      siteName: t('title'),
      images: [
        {
          url: '/og-image.png',
          width: 1200,
          height: 630,
        },
      ],
      locale: 'en_US', // This can be made dynamic if lang is in URL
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
          <MainLayout>{children}</MainLayout>
          <Toaster />
          <Footer />
        </I18nProvider>
      </body>
    </html>
  );
}
