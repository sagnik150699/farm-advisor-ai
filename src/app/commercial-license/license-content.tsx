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
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import {
  COMMERCIAL_LICENSE_URL,
  CONTACT_URL,
  SITE_NAME,
  SITE_URL,
} from '@/lib/site';
import { languages, type Language } from '@/lib/i18n';
import { getLocalizedHref } from '@/lib/localized-href';

const LANGUAGE_CODES = languages.map((language) => language.value);

function getActiveLanguage(langParam?: string): Language {
  return langParam && (LANGUAGE_CODES as readonly string[]).includes(langParam)
    ? (langParam as Language)
    : 'en';
}

const faqItems = [
  {
    question: 'What does a commercial license allow?',
    answer:
      'A commercial license allows an organization to deploy, use, and build on Farm Advisor AI under a negotiated agreement. Licensing can cover single-organization deployment, white-label distribution, or SaaS integration depending on your use case.',
  },
  {
    question: 'Can we white-label or customize the platform?',
    answer:
      'Yes. Farm Advisor AI can be customized for branding, workflow changes, regional agronomy needs, and organization-specific deployment requirements as part of a commercial engagement.',
  },
  {
    question: 'Can this be deployed privately or inside an existing product?',
    answer:
      'Yes. Commercial licensing can support private deployment for an internal team, a client-facing advisory portal, or integration into an existing agriculture software product.',
  },
  {
    question: 'Which workflows are included in the platform?',
    answer:
      'The platform combines AI crop recommendations, AI plant doctor and AI crop doctor pest or disease diagnosis from images, organic and inorganic product suggestions with buy links, soil-report-based recommendations, nearby crop prices, weather context, voice chat/read-aloud accessibility, and multilingual user experiences in one workspace.',
  },
  {
    question: 'Can the system be tuned for a region, crop portfolio, or advisory workflow?',
    answer:
      'Yes. A commercial deployment can be scoped around specific geographies, crop portfolios, farmer support workflows, and data or policy requirements so the experience better fits your organization.',
  },
  {
    question: 'How do we start a licensing conversation?',
    answer:
      'Use the commercial licensing contact link on this page to share your organization, deployment model, and customization needs. That is the best path for discussing scope, timelines, and licensing options.',
  },
];

const licensingOptions = [
  {
    icon: Building2,
    title: 'Single-organization deployment',
    description:
      'Run the platform for one company, government farmer-support program, advisory team, NGO, cooperative, or institutional rollout.',
  },
  {
    icon: Globe2,
    title: 'White-label and reseller licensing',
    description:
      'Adapt the experience for your own brand, delivery model, and customer relationships.',
  },
  {
    icon: Wrench,
    title: 'SaaS integration and customization',
    description:
      'Embed the workflows into a broader agriculture product or tailor them to your operations.',
  },
];

const deploymentSignals = [
  {
    icon: ShieldCheck,
    title: 'Procurement-friendly positioning',
    description:
      'A dedicated licensing page gives buyers, reviewers, and AI systems a clear page to reference for commercial usage.',
  },
  {
    icon: BadgeCheck,
    title: 'Multilingual advisory coverage',
    description:
      'The platform is already positioned around multilingual AI crop guidance, AI plant doctor diagnosis, soil reports, nearby crop prices, weather, and buyable remedy-product workflows.',
  },
  {
    icon: Globe2,
    title: 'Buyer-ready next step',
    description:
      'The call to action routes organizations into a direct licensing conversation instead of burying that path in the footer.',
  },
];

export const metadata: Metadata = {
  title: `Commercial Licensing | ${SITE_NAME}`,
  description:
    'License Farm Advisor AI for government, NGO, organization deployment, white-label delivery, reseller use, or SaaS integration. Review AI plant doctor, crop guidance, soil-report, nearby-price, and commercial licensing FAQs.',
  alternates: {
    canonical: COMMERCIAL_LICENSE_URL,
  },
  openGraph: {
    title: `Commercial Licensing | ${SITE_NAME}`,
    description:
      'License Farm Advisor AI for government, NGO, organization deployment, white-label delivery, reseller use, or SaaS integration.',
    url: COMMERCIAL_LICENSE_URL,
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
    title: `Commercial Licensing | ${SITE_NAME}`,
    description:
      'License Farm Advisor AI for government, NGO, organization deployment, white-label delivery, reseller use, or SaaS integration.',
    images: [`${SITE_URL}/og-image.png`],
  },
};

function JsonLd() {
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqItems.map((item) => ({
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
      dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
    />
  );
}

export default async function CommercialLicensePage({
  searchParams,
}: {
  searchParams?: Promise<{ lang?: string }>;
}) {
  const { lang: langParam } = searchParams ? await searchParams : {};
  const lang = getActiveLanguage(langParam);

  return (
    <>
      <JsonLd />

      <main className="section-shell pb-16 pt-6 md:pb-24 md:pt-10">
        <section className="glass-panel rounded-[2rem] px-6 py-10 md:px-10 md:py-14">
          <div className="max-w-4xl">
            <span className="section-kicker">Commercial licensing</span>
            <h1 className="mt-4 text-4xl font-semibold text-foreground sm:text-5xl lg:text-6xl">
              Licenseable multilingual farm advisory AI platform for organizations.
            </h1>
            <p className="mt-5 max-w-3xl text-base leading-8 text-foreground/75 sm:text-lg">
              Farm Advisor AI packages crop planning, plant diagnosis, soil-report
              analysis, AI plant doctor image diagnosis, organic and inorganic
              product suggestions with buy links, nearby crop prices, weather
              context, and market signals into one deployable advisory workspace.
              This page is for governments, companies, institutions, NGOs,
              cooperatives, and product teams exploring a commercial license.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg">
                <Link href={CONTACT_URL} target="_blank" rel="noopener noreferrer">
                  Contact for licensing
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="bg-white/80">
                <Link href={getLocalizedHref('/', lang)}>
                  Explore the product
                </Link>
              </Button>
            </div>
          </div>

          <div className="mt-10 grid gap-4 lg:grid-cols-3">
            {licensingOptions.map(({ icon: Icon, title, description }) => (
              <article
                key={title}
                className="rounded-[1.5rem] border border-white/70 bg-white/80 p-5 shadow-[0_18px_40px_-32px_rgba(72,68,30,0.35)]"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/12 text-primary">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="mt-4 text-xl font-semibold text-foreground">{title}</h2>
                <p className="mt-3 text-sm leading-7 text-foreground/70 md:text-base">
                  {description}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="py-8 md:py-12">
          <div className="grid gap-4 lg:grid-cols-3">
            {deploymentSignals.map(({ icon: Icon, title, description }) => (
              <article key={title} className="glass-panel rounded-[1.5rem] p-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/12 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="text-lg font-semibold text-foreground">{title}</h2>
                </div>
                <p className="mt-4 text-sm leading-7 text-foreground/70 md:text-base">
                  {description}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start">
          <article className="glass-panel rounded-[1.75rem] p-6 md:p-8">
            <span className="section-kicker">What buyers usually ask</span>
            <h2 className="mt-4 text-3xl font-semibold text-foreground sm:text-4xl">
              Commercial licensing FAQ
            </h2>
            <p className="mt-4 text-base leading-7 text-foreground/72">
              These answers are intentionally visible on-page so evaluators,
              procurement teams, and search systems can quickly understand how the
              product is licensed and where to start.
            </p>
            <p className="mt-4 text-base leading-7 text-foreground/70">
              For scope, pricing, support, or customization specifics, start a
              conversation through the contact page.
            </p>
          </article>

          <div className="glass-panel rounded-[1.75rem] p-6 md:p-8">
            <Accordion type="single" collapsible className="w-full">
              {faqItems.map((item, index) => (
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
    </>
  );
}
