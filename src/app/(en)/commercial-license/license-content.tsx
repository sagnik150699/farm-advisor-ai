import Link from 'next/link';
import type { Metadata } from 'next';
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  Globe2,
  ShieldCheck,
  Wrench,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { jsonLd } from '@/lib/json-ld';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import {
  COMMERCIAL_LICENSE_PATH,
  COMMERCIAL_LICENSE_URL,
  CONTACT_URL,
  SITE_NAME,
  SITE_URL,
} from '@/lib/site';
import { agentMetaTags } from '@/lib/agent-search';
import { defaultLanguage, languages, type Language } from '@/lib/i18n';
import { getLocalizedHref, getLocalizedUrl } from '@/lib/localized-href';
import { SiteShell } from '@/components/site-shell';
import {
  commercialLicenseCopy,
  type CommercialLicenseCopy,
} from '@/locales/commercial-license-copy';

const LANGUAGE_CODES = languages.map((language) => language.value);

const OPTION_ICONS = [Building2, Globe2, Wrench];
const SIGNAL_ICONS = [ShieldCheck, BadgeCheck, Globe2];

function getCopy(lang: Language): CommercialLicenseCopy {
  return commercialLicenseCopy[lang] ?? commercialLicenseCopy[defaultLanguage];
}

export function buildLicenseMetadata(lang: Language): Metadata {
  const copy = getCopy(lang);
  const canonical = getLocalizedUrl(COMMERCIAL_LICENSE_PATH, lang);

  return {
    metadataBase: new URL(SITE_URL),
    title: `${copy.metaTitle} | ${SITE_NAME}`,
    description: copy.metaDescription,
    alternates: {
      canonical,
      languages: {
        ...Object.fromEntries(
          LANGUAGE_CODES.map((code) => [
            code,
            getLocalizedUrl(COMMERCIAL_LICENSE_PATH, code),
          ])
        ),
        'x-default': COMMERCIAL_LICENSE_URL,
      },
    },
    openGraph: {
      title: `${copy.metaTitle} | ${SITE_NAME}`,
      description: copy.metaDescription,
      url: canonical,
      siteName: SITE_NAME,
      images: [
        {
          url: `${SITE_URL}/og-image.png`,
          width: 1200,
          height: 630,
          alt: `${SITE_NAME} commercial licensing`,
        },
      ],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${copy.metaTitle} | ${SITE_NAME}`,
      description: copy.metaDescription,
      images: [`${SITE_URL}/og-image.png`],
    },
    // Tells AI agents where the site's own search endpoint is.
    other: agentMetaTags,
  };
}

function JsonLd({ lang }: { lang: Language }) {
  const copy = getCopy(lang);
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: lang,
    mainEntity: copy.faqItems.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: jsonLd(structuredData) }}
    />
  );
}

export function CommercialLicenseContent({ lang }: { lang: Language }) {
  const copy = getCopy(lang);

  return (
    <SiteShell lang={lang}>
      <JsonLd lang={lang} />

      <main className="section-shell pb-16 pt-6 md:pb-24 md:pt-10">
        <section className="glass-panel rounded-[2rem] px-6 py-10 md:px-10 md:py-14">
          <div className="max-w-4xl">
            <span className="section-kicker">{copy.kicker}</span>
            <h1 className="mt-4 text-4xl font-semibold text-foreground sm:text-5xl lg:text-6xl">
              {copy.heroTitle}
            </h1>
            <p className="mt-5 max-w-3xl text-base leading-8 text-foreground/75 sm:text-lg">
              {copy.heroDescription}
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg">
                <Link href={CONTACT_URL} target="_blank" rel="noopener noreferrer">
                  {copy.ctaContact}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="bg-white/80">
                <Link href={getLocalizedHref('/', lang)}>{copy.ctaExplore}</Link>
              </Button>
            </div>
          </div>

          <div className="mt-10 grid gap-4 lg:grid-cols-3">
            {copy.licensingOptions.map((option, index) => {
              const Icon = OPTION_ICONS[index] ?? Building2;
              return (
                <article
                  key={option.title}
                  className="rounded-[1.5rem] border border-white/70 bg-white/80 p-5 shadow-[0_18px_40px_-32px_rgba(72,68,30,0.35)]"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/12 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="mt-4 text-xl font-semibold text-foreground">{option.title}</h2>
                  <p className="mt-3 text-sm leading-7 text-foreground/70 md:text-base">
                    {option.description}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        <section className="py-8 md:py-12">
          <div className="grid gap-4 lg:grid-cols-3">
            {copy.deploymentSignals.map((signal, index) => {
              const Icon = SIGNAL_ICONS[index] ?? Globe2;
              return (
                <article key={signal.title} className="glass-panel rounded-[1.5rem] p-6">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/12 text-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h2 className="text-lg font-semibold text-foreground">{signal.title}</h2>
                  </div>
                  <p className="mt-4 text-sm leading-7 text-foreground/70 md:text-base">
                    {signal.description}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start">
          <article className="glass-panel rounded-[1.75rem] p-6 md:p-8">
            <span className="section-kicker">{copy.faqKicker}</span>
            <h2 className="mt-4 text-3xl font-semibold text-foreground sm:text-4xl">
              {copy.faqTitle}
            </h2>
            <p className="mt-4 text-base leading-7 text-foreground/72">{copy.faqIntro1}</p>
            <p className="mt-4 text-base leading-7 text-foreground/70">{copy.faqIntro2}</p>
          </article>

          <div className="glass-panel rounded-[1.75rem] p-6 md:p-8">
            <Accordion type="single" collapsible className="w-full">
              {copy.faqItems.map((item, index) => (
                <AccordionItem key={item.question} value={`item-${index}`}>
                  <AccordionTrigger className="text-left text-base text-foreground hover:no-underline">
                    {item.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-sm leading-7 text-foreground/72 md:text-base">
                    {item.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>
      </main>
    </SiteShell>
  );
}
