import Link from 'next/link';
import { Suspense } from 'react';
import type { Metadata } from 'next';
import HomeClient from './HomeClient';
import { homeHeadlines } from '@/locales/home-headlines';
import { translations, languages, type Language } from '@/lib/i18n';
import { getLanguageUrl, getLocalizedHref } from '@/lib/localized-href';
import { COMMERCIAL_LICENSE_URL, SITE_NAME, SITE_URL } from '@/lib/site';

export const LANGUAGE_CODES = languages.map((language) => language.value);

const ADDITIONAL_DISCOVERY_KEYWORDS = [
  'AI plant doctor',
  'AI crop doctor',
  'AI plant disease diagnosis',
  'AI crop disease doctor',
  'AI pest detection',
  'AI farm advisor',
  'AI agriculture assistant',
  'AI soil test report analyzer',
  'nearby crop prices',
  'local crop prices',
  'market price guidance',
  'organic pesticide products',
  'inorganic pesticide products',
  'buy pesticide products online',
  'voice chat farm advisor',
  'government farmer advisory platform',
  'NGO farmer support platform',
  'commercial agriculture software license',
  'farm advisory software license',
  'white-label agriculture AI',
  'reseller farm advisory AI platform',
];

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

export function getActiveLanguage(langParam?: string): Language {
  return langParam && (LANGUAGE_CODES as readonly string[]).includes(langParam)
    ? (langParam as Language)
    : 'en';
}

export function generateHomeMetadata(lang: Language): Metadata {
  const translate = (key: string): string => {
    const keys = key.split('.');
    let result: any = translations[lang as keyof typeof translations];

    for (const currentKey of keys) {
      result = result?.[currentKey];

      if (result === undefined) {
        let fallbackResult: any = translations.en;

        for (const fallbackKey of keys) {
          fallbackResult = fallbackResult?.[fallbackKey];
        }

        return fallbackResult || key;
      }
    }

    return result || key;
  };

  const locale = LOCALE_MAP[lang] || `${lang}_${lang.toUpperCase()}`;
  const canonicalUrl = getLanguageUrl(lang);

  return {
    metadataBase: new URL(SITE_URL),
    title: translate('seo.title'),
    description: translate('seo.description'),
    keywords: [
      ...translate('seo.keywords').split(', '),
      ...ADDITIONAL_DISCOVERY_KEYWORDS,
    ],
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
          LANGUAGE_CODES.map((code) => [code, getLanguageUrl(code)])
        ),
        'x-default': SITE_URL,
      },
    },
    openGraph: {
      title: translate('seo.og.title'),
      description: translate('seo.og.description'),
      url: canonicalUrl,
      siteName: SITE_NAME,
      images: [
        {
          url: '/og-image.png',
          width: 1200,
          height: 630,
          alt: translate('seo.og.title'),
          type: 'image/png',
        },
      ],
      locale,
      alternateLocale: LANGUAGE_CODES.filter((code) => code !== lang).map(
        (code) => LOCALE_MAP[code] || `${code}_${code.toUpperCase()}`
      ),
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: translate('seo.twitter.title'),
      description: translate('seo.twitter.description'),
      images: [
        {
          url: '/og-image.png',
          alt: translate('seo.twitter.title'),
        },
      ],
    },
    other: {
      'msapplication-TileColor': '#16a34a',
    },
  };
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string }>;
}): Promise<Metadata> {
  const { lang: langParam } = await searchParams;
  const lang = getActiveLanguage(langParam);
  return generateHomeMetadata(lang);
}

function t(lang: string, key: string): string {
  const keys = key.split('.');
  let result: any = translations[lang as keyof typeof translations];

  for (const currentKey of keys) {
    result = result?.[currentKey];

    if (result === undefined) {
      return '';
    }
  }

  return typeof result === 'string' ? result : '';
}

function tList(lang: string, key: string): string[] {
  const keys = key.split('.');
  let result: any = translations[lang as keyof typeof translations];

  for (const currentKey of keys) {
    result = result?.[currentKey];

    if (result === undefined) {
      let fallback: any = translations.en;
      for (const fallbackKey of keys) {
        fallback = fallback?.[fallbackKey];
      }
      return Array.isArray(fallback) ? fallback : [];
    }
  }

  return Array.isArray(result) ? result : [];
}

function JsonLd({ lang }: { lang: string }) {
  const title = t(lang, 'seo.title') || t(lang, 'title') || 'Farm Advisor AI';
  const description = t(lang, 'seo.description') || '';
  const canonicalUrl = getLanguageUrl(getActiveLanguage(lang));

  const polyHouseTitle =
    t(lang, 'polyHouseFarming.title') || t('en', 'polyHouseFarming.title');
  const polyHouseDescription =
    t(lang, 'polyHouseFarming.description') ||
    t('en', 'polyHouseFarming.description');
  const polyHouseTopics = tList(lang, 'polyHouseFarming.topics');
  const polyHouseTopicsEn = tList('en', 'polyHouseFarming.topics');

  const structuredData: Record<string, unknown>[] = [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      '@id': `${SITE_URL}#organization`,
      name: SITE_NAME,
      url: SITE_URL,
      logo: `${SITE_URL}/og-image.png`,
      description:
        'Licenseable multilingual farm advisory AI platform for governments, NGOs, organizations, agronomists, and advisory teams. Covers AI plant doctor and AI crop doctor image diagnosis, crop planning, organic and inorganic product suggestions with buy links, soil-report analysis, nearby crop prices, weather, market signals, voice accessibility, and poly house (polyhouse / greenhouse) protected-cultivation guidance.',
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': `${SITE_URL}#website`,
      name: SITE_NAME,
      url: SITE_URL,
      description,
      inLanguage: LANGUAGE_CODES,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: title,
      description,
      inLanguage: lang,
      isPartOf: {
        '@id': `${SITE_URL}#website`,
      },
      about: [
        {
          '@id': `${SITE_URL}#organization`,
        },
        {
          '@id': `${SITE_URL}#poly-house-farming`,
        },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      '@id': `${canonicalUrl}#webapp`,
      name: title,
      alternateName: [
        SITE_NAME,
        'AI Plant Doctor',
        'AI Crop Doctor',
        'AI Farm Advisor',
        'AI Soil Test Report Analyzer',
        'White-label Agriculture AI Platform',
      ],
      url: canonicalUrl,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      description,
      inLanguage: lang,
      acquireLicensePage: COMMERCIAL_LICENSE_URL,
      featureList: [
        'AI-powered crop recommendations',
        'AI plant doctor image diagnosis',
        'AI crop doctor pest and disease identification from photos',
        'Organic and inorganic product suggestions with buy links',
        'Real-time weather reports',
        'Nearby crop prices based on the provided location',
        'Soil test report analysis',
        'Voice chat and read-aloud accessibility',
        'Poly house (polyhouse / greenhouse) farming guidance for protected cultivation',
        `Multi-language support for ${LANGUAGE_CODES.length} languages`,
        'Commercial licensing for government, NGO, private deployment, white-labeling, reseller use, and SaaS integration',
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      '@id': `${SITE_URL}#poly-house-farming`,
      name: polyHouseTitle,
      serviceType: 'Poly house (polyhouse / greenhouse) farming advisory',
      description: polyHouseDescription,
      inLanguage: lang,
      areaServed: 'Worldwide',
      provider: {
        '@id': `${SITE_URL}#organization`,
      },
      audience: {
        '@type': 'Audience',
        audienceType:
          'Farmers, agronomists, and advisory teams running greenhouse or polytunnel projects',
      },
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: polyHouseTitle,
        itemListElement: (polyHouseTopics.length > 0
          ? polyHouseTopics
          : polyHouseTopicsEn
        ).map((topic, index) => ({
          '@type': 'Offer',
          position: index + 1,
          itemOffered: {
            '@type': 'Service',
            name: topic,
          },
        })),
      },
      keywords:
        t(lang, 'polyHouseFarming.keywords') ||
        t('en', 'polyHouseFarming.keywords'),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      '@id': `${canonicalUrl}#poly-house-faq`,
      inLanguage: lang,
      mainEntity: [
        {
          '@type': 'Question',
          name:
            lang === 'en'
              ? 'What is poly house farming?'
              : `${polyHouseTitle} — overview`,
          acceptedAnswer: {
            '@type': 'Answer',
            text: polyHouseDescription,
          },
        },
        {
          '@type': 'Question',
          name:
            lang === 'en'
              ? 'Which crops are best for polyhouse cultivation?'
              : `${polyHouseTitle} — crop selection`,
          acceptedAnswer: {
            '@type': 'Answer',
            text:
              (polyHouseTopics[1] ?? polyHouseTopicsEn[1] ?? '') ||
              polyHouseDescription,
          },
        },
        {
          '@type': 'Question',
          name:
            lang === 'en'
              ? 'How does Farm Advisor AI help with poly house farming?'
              : `${polyHouseTitle} — how Farm Advisor AI helps`,
          acceptedAnswer: {
            '@type': 'Answer',
            text: polyHouseDescription,
          },
        },
      ],
    },
  ];

  return (
    <>
      {structuredData.map((data, index) => (
        <script
          key={index}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
        />
      ))}
    </>
  );
}

function SearchOverview({ lang }: { lang: Language }) {
  const copy = homeHeadlines[lang] ?? homeHeadlines.en;
  const summary = t(lang, 'seo.description');
  const polyHouseTitle =
    t(lang, 'polyHouseFarming.title') || t('en', 'polyHouseFarming.title');
  const polyHouseDescription =
    t(lang, 'polyHouseFarming.description') ||
    t('en', 'polyHouseFarming.description');
  const polyHouseTopics = tList(lang, 'polyHouseFarming.topics');
  const polyHouseTopicsEn = tList('en', 'polyHouseFarming.topics');
  const polyHouseTopicList =
    polyHouseTopics.length > 0 ? polyHouseTopics : polyHouseTopicsEn;
  const featureCards = [
    {
      title: copy.recommendationsTitle,
      description: copy.recommendationsDescription,
    },
    {
      title: copy.diagnosticsTitle,
      description: copy.diagnosticsDescription,
    },
    {
      title: t(lang, 'completeRecommendation.title'),
      description: t(lang, 'completeRecommendation.description'),
    },
    {
      title: copy.insightsTitle,
      description: copy.insightsDescription,
    },
    {
      title: polyHouseTitle,
      description: polyHouseDescription,
    },
  ];

  return (
    <>
      <div className="section-shell">
        <div className="section-divider" />
      </div>

      <section
        className="section-shell py-6 md:py-10"
        aria-labelledby="overview-title"
      >
        <div className="grid gap-6 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
          <article className="glass-panel rounded-[1.75rem] p-6 md:p-8">
            <span className="section-kicker">{copy.badge}</span>
            <h2
              id="overview-title"
              className="mt-4 text-3xl font-semibold text-foreground sm:text-4xl"
            >
              {copy.panelTitle}
            </h2>
            <p className="mt-4 text-base leading-7 text-foreground/72 sm:text-lg">
              {summary}
            </p>
            <p className="mt-4 text-base leading-7 text-foreground/70">
              {copy.description}
            </p>
            <p className="mt-4 text-base leading-7 text-foreground/70">
              Organizations can{' '}
              <Link
                href={getLocalizedHref('/commercial-license', lang)}
                className="font-medium text-primary transition-colors hover:text-primary/80 hover:underline underline-offset-4"
              >
                review commercial licensing options
              </Link>{' '}
              for private deployment, white-label delivery, and SaaS integration.
            </p>

            <div className="mt-6 flex flex-wrap gap-2 text-sm text-foreground/70">
              {featureCards.map((card) => (
                <span
                  key={card.title}
                  className="rounded-full border border-primary/15 bg-primary/10 px-3 py-2"
                >
                  {card.title}
                </span>
              ))}
            </div>
          </article>

          <div className="grid gap-4 md:grid-cols-2">
            {featureCards.map((card) => (
              <article
                key={card.title}
                className="glass-panel rounded-[1.5rem] p-5 md:p-6"
              >
                <h3 className="text-xl font-semibold text-foreground">{card.title}</h3>
                <p className="mt-3 text-sm leading-7 text-foreground/70 md:text-base">
                  {card.description}
                </p>
              </article>
            ))}
          </div>
        </div>

        <article
          id="poly-house-farming"
          className="glass-panel mt-8 rounded-[1.75rem] p-6 md:p-8"
          aria-labelledby="poly-house-farming-title"
        >
          <span className="section-kicker">Polyhouse · Greenhouse · Protected cultivation</span>
          <h2
            id="poly-house-farming-title"
            className="mt-4 text-2xl font-semibold text-foreground sm:text-3xl"
          >
            {polyHouseTitle}
          </h2>
          <p className="mt-4 text-base leading-7 text-foreground/72 sm:text-lg">
            {polyHouseDescription}
          </p>
          {polyHouseTopicList.length > 0 && (
            <ul className="mt-5 grid gap-2 text-sm leading-6 text-foreground/75 md:grid-cols-2 md:text-base md:leading-7">
              {polyHouseTopicList.map((topic) => (
                <li
                  key={topic}
                  className="rounded-2xl border border-primary/10 bg-primary/5 px-4 py-3"
                >
                  {topic}
                </li>
              ))}
            </ul>
          )}
        </article>
      </section>
    </>
  );
}

export function HomePage({ lang }: { lang: Language }) {
  return (
    <>
      <JsonLd lang={lang} />
      <Suspense>
        <HomeClient />
      </Suspense>
      <SearchOverview lang={lang} />
    </>
  );
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string }>;
}) {
  const { lang: langParam } = await searchParams;
  const lang = getActiveLanguage(langParam);

  return <HomePage lang={lang} />;
}
