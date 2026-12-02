import type { MetadataRoute } from 'next';
import { languages as supportedLanguages } from '@/lib/i18n';
import { getLanguageUrl, getLocalizedUrl } from '@/lib/localized-href';
import {
  COMMERCIAL_LICENSE_PATH,
  COMMERCIAL_LICENSE_URL,
  LLMS_FULL_TXT_URL,
  LLMS_TXT_URL,
  SITE_URL,
} from '@/lib/site';
import { FAQ_PATH } from '@/lib/faq-content';
import { PRIVACY_PATH } from '@/lib/privacy-content';

// Stable per-page dates. `new Date()` would stamp every URL with the build
// time on every deploy, which trains Google to ignore <lastmod> entirely.
// Bump these only when the page content actually changes.
const HOME_LAST_MODIFIED = new Date('2026-06-04T00:00:00.000Z');
const LICENSE_LAST_MODIFIED = new Date('2026-06-04T00:00:00.000Z');
const PRIVACY_LAST_MODIFIED = new Date('2026-12-02T00:00:00.000Z');
const FAQ_LAST_MODIFIED = new Date('2026-12-02T00:00:00.000Z');
const LLMS_LAST_MODIFIED = new Date('2026-05-24T00:00:00.000Z');

export default function sitemap(): MetadataRoute.Sitemap {

  // hreflang map for the home page across every supported language.
  const homeLanguages: Record<string, string> = { 'x-default': SITE_URL };
  supportedLanguages.forEach(({ value }) => {
    homeLanguages[value] = getLanguageUrl(value);
  });

  // hreflang map for the commercial-license page across every language.
  const licenseLanguages: Record<string, string> = {
    'x-default': COMMERCIAL_LICENSE_URL,
  };
  supportedLanguages.forEach(({ value }) => {
    licenseLanguages[value] = getLocalizedUrl(COMMERCIAL_LICENSE_PATH, value);
  });

  return [
    ...supportedLanguages.map(({ value }) => ({
      url: getLanguageUrl(value),
      lastModified: HOME_LAST_MODIFIED,
      changeFrequency: 'weekly' as const,
      priority: value === 'en' ? 1 : 0.8,
      alternates: { languages: homeLanguages },
    })),
    ...supportedLanguages.map(({ value }) => ({
      url: getLocalizedUrl(COMMERCIAL_LICENSE_PATH, value),
      lastModified: LICENSE_LAST_MODIFIED,
      changeFrequency: 'monthly' as const,
      priority: value === 'en' ? 0.7 : 0.6,
      alternates: { languages: licenseLanguages },
    })),
    {
      url: `${SITE_URL}${FAQ_PATH}`,
      lastModified: FAQ_LAST_MODIFIED,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    },
    {
      url: `${SITE_URL}${PRIVACY_PATH}`,
      lastModified: PRIVACY_LAST_MODIFIED,
      changeFrequency: 'yearly' as const,
      priority: 0.4,
    },
    {
      url: LLMS_TXT_URL,
      lastModified: LLMS_LAST_MODIFIED,
      changeFrequency: 'monthly' as const,
      priority: 0.3,
    },
    {
      url: LLMS_FULL_TXT_URL,
      lastModified: LLMS_LAST_MODIFIED,
      changeFrequency: 'monthly' as const,
      priority: 0.3,
    },
  ];
}
