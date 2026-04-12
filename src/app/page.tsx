import Link from 'next/link';
import { Suspense } from 'react';
import type { Metadata } from 'next';
import HomeClient from './HomeClient';
import { homeHeadlines } from '@/locales/home-headlines';
import { translations, languages, type Language } from '@/lib/i18n';
import { getLocalizedHref } from '@/lib/localized-href';
import { COMMERCIAL_LICENSE_URL, SITE_NAME, SITE_URL } from '@/lib/site';

const LANGUAGE_CODES = languages.map((language) => language.value);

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

function getActiveLanguage(langParam?: string): Language {
  return langParam && (LANGUAGE_CODES as readonly string[]).includes(langParam)
    ? (langParam as Language)
    : 'en';
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string }>;
}): Promise<Metadata> {
  const { lang: langParam } = await searchParams;
  const lang = getActiveLanguage(langParam);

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
  const canonicalUrl = lang === 'en' ? SITE_URL : `${SITE_URL}/?lang=${lang}`;

  return {
    metadataBase: new URL(SITE_URL),
    title: translate('seo.title'),
    description: translate('seo.description'),
    keywords: translate('seo.keywords').split(', '),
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

function JsonLd({ lang }: { lang: string }) {
  const title = t(lang, 'seo.title') || t(lang, 'title') || 'Farm Advisor AI';
  const description = t(lang, 'seo.description') || '';
  const canonicalUrl = lang === 'en' ? SITE_URL : `${SITE_URL}/?lang=${lang}`;

  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      '@id': `${SITE_URL}#organization`,
      name: SITE_NAME,
      url: SITE_URL,
      logo: `${SITE_URL}/og-image.png`,
      description:
        'Licenseable multilingual farm advisory AI platform for organizations, agronomists, and advisory teams.',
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
      about: {
        '@id': `${SITE_URL}#organization`,
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      '@id': `${canonicalUrl}#webapp`,
      name: title,
      url: canonicalUrl,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      description,
      inLanguage: lang,
      acquireLicensePage: COMMERCIAL_LICENSE_URL,
      featureList: [
        'AI-powered crop recommendations',
        'Pest and disease identification from photos',
        'Real-time weather reports',
        'Local market price tracking',
        'Soil test report analysis',
        `Multi-language support for ${LANGUAGE_CODES.length} languages`,
        'Commercial licensing for private deployment, white-labeling, and SaaS integration',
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
      </section>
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
