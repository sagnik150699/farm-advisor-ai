import { Suspense } from 'react';
import type { Metadata } from 'next';
import HomeClient from './HomeClient';
import { translations, languages } from '@/lib/i18n';

const SITE_URL = 'https://farmadvisorai.codingliquids.com';
const LANGUAGE_CODES = languages.map(l => l.value);

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string }>;
}): Promise<Metadata> {
  const { lang: langParam } = await searchParams;
  const lang =
    langParam && (LANGUAGE_CODES as readonly string[]).includes(langParam)
      ? langParam
      : 'en';

  const t = (key: string): string => {
    const keys = key.split('.');
    let result: any = translations[lang as keyof typeof translations];
    for (const k of keys) {
      result = result?.[k];
      if (result === undefined) {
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
    metadataBase: new URL(SITE_URL),
    title: t('seo.title'),
    description: t('seo.description'),
    keywords: t('seo.keywords').split(', '),
    alternates: {
      canonical: `${SITE_URL}/?lang=${lang}`,
      languages: {
        ...Object.fromEntries(
          LANGUAGE_CODES.map((code) => [code, `${SITE_URL}/?lang=${code}`])
        ),
        'x-default': SITE_URL,
      },
    },
    openGraph: {
      title: t('seo.og.title'),
      description: t('seo.og.description'),
      url: `${SITE_URL}/?lang=${lang}`,
      siteName: t('title'),
      images: [{ url: '/og-image.png', width: 1200, height: 630 }],
      locale: lang === 'en' ? 'en_US' : `${lang}_${lang.toUpperCase()}`,
      alternateLocale: LANGUAGE_CODES.filter((c) => c !== lang).map((c) =>
        c === 'en' ? 'en_US' : `${c}_${c.toUpperCase()}`
      ),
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

/**
 * Helper to safely get a nested translation value.
 */
function t(lang: string, key: string): string {
  const keys = key.split('.');
  let result: any = translations[lang as keyof typeof translations];
  for (const k of keys) {
    result = result?.[k];
    if (result === undefined) return '';
  }
  return typeof result === 'string' ? result : '';
}

/**
 * Server component wrapper for the homepage.
 * Renders static, keyword-rich HTML in ALL supported languages so that
 * search engine crawlers can see real text content in the raw HTML.
 * The interactive client component loads on top.
 */
export default function Home() {
  return (
    <>
      {/* Static SEO content — visible to crawlers in the raw HTML */}
      <section className="sr-only" aria-label="About Farm Advisor AI">
        {languages.map((lang) => (
          <article key={lang.value} lang={lang.value}>
            <h1>{t(lang.value, 'seo.title') || t(lang.value, 'title')}</h1>
            <p>{t(lang.value, 'seo.description')}</p>
            <h2>{t(lang.value, 'cropRecommendation.title')}</h2>
            <p>{t(lang.value, 'cropRecommendation.description')}</p>
            <h2>{t(lang.value, 'pestIdentification.title')}</h2>
            <p>{t(lang.value, 'pestIdentification.description')}</p>
            <h2>{t(lang.value, 'weatherReport.title')}</h2>
            <h2>{t(lang.value, 'marketPrices.title')}</h2>
            <h2>{t(lang.value, 'completeRecommendation.title')}</h2>
            <p>{t(lang.value, 'completeRecommendation.description')}</p>
          </article>
        ))}
      </section>

      {/* Interactive app */}
      <Suspense>
        <HomeClient />
      </Suspense>
    </>
  );
}
