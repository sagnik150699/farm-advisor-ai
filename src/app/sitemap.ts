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

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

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
      lastModified,
      changeFrequency: 'weekly' as const,
      priority: value === 'en' ? 1 : 0.8,
      alternates: { languages: homeLanguages },
    })),
    ...supportedLanguages.map(({ value }) => ({
      url: getLocalizedUrl(COMMERCIAL_LICENSE_PATH, value),
      lastModified,
      changeFrequency: 'monthly' as const,
      priority: value === 'en' ? 0.7 : 0.6,
      alternates: { languages: licenseLanguages },
    })),
    {
      url: LLMS_TXT_URL,
      lastModified,
      changeFrequency: 'monthly' as const,
      priority: 0.3,
    },
    {
      url: LLMS_FULL_TXT_URL,
      lastModified,
      changeFrequency: 'monthly' as const,
      priority: 0.3,
    },
  ];
}
