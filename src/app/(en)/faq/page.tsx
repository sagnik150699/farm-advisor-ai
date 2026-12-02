import Link from 'next/link';
import type { Metadata } from 'next';
import { HelpCircle } from 'lucide-react';

import { SiteShell } from '@/components/site-shell';
import { Button } from '@/components/ui/button';
import { agentMetaTags } from '@/lib/agent-search';
import { FAQ_LAST_UPDATED, FAQ_PATH, faqPage } from '@/lib/faq-content';
import { defaultLanguage } from '@/lib/i18n';
import { jsonLd } from '@/lib/json-ld';
import { PRIVACY_PATH } from '@/lib/privacy-content';
import { COMMERCIAL_LICENSE_PATH, SITE_NAME, SITE_URL } from '@/lib/site';

const canonical = `${SITE_URL}${FAQ_PATH}`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: `FAQ | ${SITE_NAME}`,
  description: faqPage.description,
  alternates: { canonical },
  openGraph: {
    title: faqPage.title,
    description: faqPage.description,
    url: canonical,
    siteName: SITE_NAME,
    images: [{ url: `${SITE_URL}/og-image.png`, width: 1200, height: 630, alt: SITE_NAME }],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: faqPage.title,
    description: faqPage.description,
    images: [`${SITE_URL}/og-image.png`],
  },
  // Tells AI agents where the site's own search endpoint is.
  other: agentMetaTags,
};

// The same questions and answers the page shows, for search engines.
const structuredData = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  '@id': `${canonical}#faq`,
  url: canonical,
  name: faqPage.title,
  inLanguage: 'en',
  mainEntity: faqPage.items.map((item) => ({
    '@type': 'Question',
    name: item.question,
    acceptedAnswer: { '@type': 'Answer', text: item.answer },
  })),
};

export default function FaqPage() {
  return (
    <SiteShell lang={defaultLanguage}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(structuredData) }}
      />
      <main className="section-shell pb-16 pt-6 md:pb-24 md:pt-10">
        <section className="glass-panel rounded-[2rem] px-6 py-10 md:px-10 md:py-14">
          <div className="max-w-4xl">
            <span className="section-kicker">FAQ</span>
            <h1 className="mt-4 text-4xl font-semibold text-foreground sm:text-5xl">{faqPage.title}</h1>
            <p className="mt-3 text-sm text-foreground/60">Last updated: {FAQ_LAST_UPDATED}</p>
            <p className="mt-5 max-w-3xl text-base leading-8 text-foreground/75 sm:text-lg">{faqPage.intro}</p>
          </div>
        </section>

        <section className="grid gap-4 py-8 md:grid-cols-2 md:py-12">
          {faqPage.items.map((item) => (
            <article key={item.question} className="glass-panel rounded-[1.5rem] p-6">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/12 text-primary">
                  <HelpCircle className="h-5 w-5" />
                </div>
                <h2 className="pt-1.5 text-lg font-semibold text-foreground">{item.question}</h2>
              </div>
              <p className="mt-4 text-sm leading-7 text-foreground/70 md:text-base">{item.answer}</p>
            </article>
          ))}
        </section>

        <div className="flex flex-wrap justify-center gap-3">
          <Button asChild size="lg">
            <Link href="/">Open {SITE_NAME}</Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="bg-white/80">
            <Link href={COMMERCIAL_LICENSE_PATH}>Commercial licensing</Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="bg-white/80">
            <Link href={PRIVACY_PATH}>Privacy</Link>
          </Button>
        </div>
      </main>
    </SiteShell>
  );
}
