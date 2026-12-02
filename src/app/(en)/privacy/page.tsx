import Link from 'next/link';
import type { Metadata } from 'next';
import { ShieldCheck } from 'lucide-react';

import { SiteShell } from '@/components/site-shell';
import { Button } from '@/components/ui/button';
import { agentMetaTags } from '@/lib/agent-search';
import { defaultLanguage } from '@/lib/i18n';
import { PRIVACY_LAST_UPDATED, PRIVACY_PATH, privacyPage } from '@/lib/privacy-content';
import { SITE_NAME, SITE_URL } from '@/lib/site';

const canonical = `${SITE_URL}${PRIVACY_PATH}`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: `Privacy and Data Use | ${SITE_NAME}`,
  description: privacyPage.description,
  alternates: { canonical },
  openGraph: {
    title: privacyPage.title,
    description: privacyPage.description,
    url: canonical,
    siteName: SITE_NAME,
    images: [{ url: `${SITE_URL}/og-image.png`, width: 1200, height: 630, alt: SITE_NAME }],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: privacyPage.title,
    description: privacyPage.description,
    images: [`${SITE_URL}/og-image.png`],
  },
  // Tells AI agents where the site's own search endpoint is.
  other: agentMetaTags,
};

export default function PrivacyPage() {
  return (
    <SiteShell lang={defaultLanguage}>
      <main className="section-shell pb-16 pt-6 md:pb-24 md:pt-10">
        <section className="glass-panel rounded-[2rem] px-6 py-10 md:px-10 md:py-14">
          <div className="max-w-4xl">
            <span className="section-kicker">Privacy</span>
            <h1 className="mt-4 text-4xl font-semibold text-foreground sm:text-5xl">
              {privacyPage.title}
            </h1>
            <p className="mt-3 text-sm text-foreground/60">Last updated: {PRIVACY_LAST_UPDATED}</p>
            {privacyPage.intro.map((paragraph) => (
              <p key={paragraph} className="mt-5 max-w-3xl text-base leading-8 text-foreground/75 sm:text-lg">
                {paragraph}
              </p>
            ))}
          </div>
        </section>

        <section className="grid gap-4 py-8 md:grid-cols-2 md:py-12">
          {privacyPage.sections.map((section) => (
            <article key={section.title} className="glass-panel rounded-[1.5rem] p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/12 text-primary">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <h2 className="text-lg font-semibold text-foreground">{section.title}</h2>
              </div>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph} className="mt-4 text-sm leading-7 text-foreground/70 md:text-base">
                  {paragraph}
                </p>
              ))}
            </article>
          ))}
        </section>

        <div className="flex justify-center">
          <Button asChild size="lg" variant="outline" className="bg-white/80">
            <Link href="/">Back to {SITE_NAME}</Link>
          </Button>
        </div>
      </main>
    </SiteShell>
  );
}
