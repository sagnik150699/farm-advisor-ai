import { Suspense } from 'react';

import { Toaster } from '@/components/ui/toaster';
import { I18nProvider } from '@/context/i18n-provider';
import { Footer } from '@/components/footer';
import { FirebaseAnalytics } from '@/components/firebase-analytics';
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
        <FirebaseAnalytics />
      </Suspense>
      <div className="flex-grow">{children}</div>
      <Toaster />
      <Footer />
    </I18nProvider>
  );
}
