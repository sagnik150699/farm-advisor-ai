import { Suspense } from 'react';
import type { Metadata } from 'next';
import HomeClient from './HomeClient';
import { translations, languages } from '@/lib/i18n';

const SITE_URL = 'https://farmadvisorai.codingliquids.com';
const LANGUAGE_CODES = languages.map(l => l.value);

/** Correct OG locale codes (language_COUNTRY) */
const LOCALE_MAP: Record<string, string> = {
  en: 'en_US',
  es: 'es_ES',
  fr: 'fr_FR',
  de: 'de_DE',
  it: 'it_IT',
  pl: 'pl_PL',
  pt: 'pt_PT',
  uk: 'uk_UA',
  nl: 'nl_NL',
  da: 'da_DK',
  sv: 'sv_SE',
  ro: 'ro_RO',
  bg: 'bg_BG',
  ca: 'ca_ES',
  fi: 'fi_FI',
  ga: 'ga_IE',
  et: 'et_EE',
  hu: 'hu_HU',
};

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

  const locale = LOCALE_MAP[lang] || `${lang}_${lang.toUpperCase()}`;
  const canonicalUrl = lang === 'en' ? SITE_URL : `${SITE_URL}/?lang=${lang}`;

  return {
    metadataBase: new URL(SITE_URL),
    title: t('seo.title'),
    description: t('seo.description'),
    keywords: t('seo.keywords').split(', '),
    robots: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
      googleBot: {
        index: true,
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1,
        'max-video-preview': -1,
      },
    },
    alternates: {
      canonical: canonicalUrl,
      languages: {
        ...Object.fromEntries(
          LANGUAGE_CODES.map((code) => [
            code,
            code === 'en' ? SITE_URL : `${SITE_URL}/?lang=${code}`,
          ])
        ),
        'x-default': SITE_URL,
      },
    },
    openGraph: {
      title: t('seo.og.title'),
      description: t('seo.og.description'),
      url: canonicalUrl,
      siteName: 'Farm Advisor AI',
      images: [
        {
          url: '/og-image.png',
          width: 1200,
          height: 630,
          alt: t('seo.og.title'),
          type: 'image/png',
        },
      ],
      locale,
      alternateLocale: LANGUAGE_CODES.filter((c) => c !== lang).map(
        (c) => LOCALE_MAP[c] || `${c}_${c.toUpperCase()}`
      ),
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: t('seo.twitter.title'),
      description: t('seo.twitter.description'),
      images: [
        {
          url: '/og-image.png',
          alt: t('seo.twitter.title'),
        },
      ],
    },
    other: {
      'msapplication-TileColor': '#16a34a',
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
 * JSON-LD structured data for the page.
 * Includes WebSite, Organization, and WebApplication schemas.
 */
function JsonLd({ lang }: { lang: string }) {
  const title = t(lang, 'seo.title') || t(lang, 'title') || 'Farm Advisor AI';
  const description = t(lang, 'seo.description') || '';

  const structuredData = [
    // Organization
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'Farm Advisor AI',
      url: SITE_URL,
      logo: `${SITE_URL}/og-image.png`,
      description: 'AI-powered agricultural advisory platform helping farmers make data-driven decisions.',
    },
    // WebSite with SearchAction
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Farm Advisor AI',
      url: SITE_URL,
      description,
      inLanguage: LANGUAGE_CODES,
      potentialAction: {
        '@type': 'SearchAction',
        target: {
          '@type': 'EntryPoint',
          urlTemplate: `${SITE_URL}/?lang={language}`,
        },
        'query-input': 'required name=language',
      },
    },
    // WebApplication
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: title,
      url: SITE_URL,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      description,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
      featureList: [
        'AI-powered crop recommendations',
        'Pest and disease identification from photos',
        'Real-time weather reports',
        'Local market price tracking',
        'Soil test report analysis',
        'Multi-language support for 18 languages',
      ],
    },
    // FAQPage
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'What is Farm Advisor AI?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Farm Advisor AI is a free, AI-powered agricultural advisory tool that provides personalized crop recommendations, pest and disease identification, real-time weather reports, and local market prices to help farmers make informed decisions.',
          },
        },
        {
          '@type': 'Question',
          name: 'How does the crop recommendation system work?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'The crop recommendation system uses AI to analyze your location, soil type, and local weather patterns to suggest the most suitable crops for your specific conditions.',
          },
        },
        {
          '@type': 'Question',
          name: 'Can I identify plant pests and diseases using Farm Advisor AI?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes, you can upload a photo of an affected plant and the AI will diagnose the pest or disease, providing both organic and inorganic treatment recommendations.',
          },
        },
        {
          '@type': 'Question',
          name: 'What languages does Farm Advisor AI support?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Farm Advisor AI supports 18 languages including English, Spanish, French, German, Italian, Polish, Portuguese, Ukrainian, Dutch, Danish, Swedish, Romanian, Bulgarian, Catalan, Finnish, Irish, Estonian, and Hungarian.',
          },
        },
        {
          '@type': 'Question',
          name: 'Is Farm Advisor AI free to use?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes, Farm Advisor AI is completely free to use. Simply visit the website, select your language, and start getting AI-powered farming advice.',
          },
        },
      ],
    },
  ];

  return (
    <>
      {structuredData.map((data, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
        />
      ))}
    </>
  );
}

/**
 * Server component wrapper for the homepage.
 * Renders JSON-LD structured data and semantic HTML for crawlers,
 * then loads the interactive client component on top.
 */
export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string }>;
}) {
  const { lang: langParam } = await searchParams;
  const lang =
    langParam && (LANGUAGE_CODES as readonly string[]).includes(langParam)
      ? langParam
      : 'en';

  return (
    <>
      {/* JSON-LD structured data for search engines */}
      <JsonLd lang={lang} />

      {/* Semantic SEO content — visible to crawlers, accessible via screen readers */}
      <section className="sr-only" aria-label="About Farm Advisor AI">
        <article lang={lang}>
          <h1>{t(lang, 'seo.title') || t(lang, 'title')}</h1>
          <p>{t(lang, 'seo.description')}</p>
          <h2>{t(lang, 'cropRecommendation.title')}</h2>
          <p>{t(lang, 'cropRecommendation.description')}</p>
          <h2>{t(lang, 'pestIdentification.title')}</h2>
          <p>{t(lang, 'pestIdentification.description')}</p>
          <h2>{t(lang, 'weatherReport.title')}</h2>
          <h2>{t(lang, 'marketPrices.title')}</h2>
          <h2>{t(lang, 'completeRecommendation.title')}</h2>
          <p>{t(lang, 'completeRecommendation.description')}</p>
        </article>
      </section>

      {/* Interactive app */}
      <Suspense>
        <HomeClient />
      </Suspense>
    </>
  );
}
