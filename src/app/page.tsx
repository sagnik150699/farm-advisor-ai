import { Suspense } from 'react';
import HomeClient from './HomeClient';
import { translations, languages } from '@/lib/i18n';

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
