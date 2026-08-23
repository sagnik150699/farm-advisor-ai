import Link from 'next/link';
import type { Metadata } from 'next';

import { SiteShell } from '@/components/site-shell';
import { Button } from '@/components/ui/button';
import { defaultLanguage } from '@/lib/i18n';
import { SITE_NAME } from '@/lib/site';

export const metadata: Metadata = {
  title: `Page not found | ${SITE_NAME}`,
  robots: { index: false, follow: true },
};

// Must render a page (HTTP 404) rather than redirecting to "/". A permanent
// redirect from every unknown URL is a soft 404: Google reports the target as
// a duplicate, burns crawl budget, and suppresses indexing of the real pages.
export default function NotFound() {
  return (
    <SiteShell lang={defaultLanguage}>
      <main className="section-shell flex flex-1 items-center justify-center py-24">
        <div className="glass-panel max-w-xl rounded-[2rem] px-8 py-12 text-center">
          <span className="section-kicker">404</span>
          <h1 className="mt-4 text-3xl font-semibold text-foreground sm:text-4xl">
            This page doesn&apos;t exist
          </h1>
          <p className="mt-4 text-base leading-7 text-foreground/70">
            The page you were looking for may have moved or never existed.
          </p>
          <Button asChild size="lg" className="mt-8">
            <Link href="/">Back to {SITE_NAME}</Link>
          </Button>
        </div>
      </main>
    </SiteShell>
  );
}
