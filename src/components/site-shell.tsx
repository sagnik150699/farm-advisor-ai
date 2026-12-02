import { Suspense } from 'react';

import { Toaster } from '@/components/ui/toaster';
import { I18nProvider } from '@/context/i18n-provider';
import { Footer } from '@/components/footer';
import { SiteAnalytics } from '@/components/site-analytics';
import { CookieConsent } from '@/components/cookie-consent';
import type { Language } from '@/lib/i18n';

/**
 * Shared chrome for every page. The active language is passed down from the
 * route segment (not read from request headers) so that every route can be
 * statically prerendered instead of forcing a per-request server render.
 */
export function SiteShell({
  lang,
  children,
}: {
  lang: Language;
  children: React.ReactNode;
}) {
  return (
    <I18nProvider initialLanguage={lang}>
      <Suspense>
        <SiteAnalytics />
      </Suspense>
      {/* overflow-x-clip: slide-in animations start off-screen; without it they widen
          the page on phones, and fixed panels (cookie notice) grow with it. */}
      <div className="flex-grow overflow-x-clip">{children}</div>
      <Toaster />
      <Footer />
      <CookieConsent />
    </I18nProvider>
  );
}
