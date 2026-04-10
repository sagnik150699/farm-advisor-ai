import type { MetadataRoute } from 'next';
import { languages as supportedLanguages } from '@/lib/i18n';
import { COMMERCIAL_LICENSE_URL, SITE_URL } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const languages: Record<string, string> = {
    'x-default': SITE_URL,
  };
  supportedLanguages.forEach(({ value }) => {
    languages[value] = value === 'en' ? SITE_URL : `${SITE_URL}/?lang=${value}`;
  });

  const alternates = { languages };

  return [
    ...supportedLanguages.map(({ value }) => ({
      url: value === 'en' ? SITE_URL : `${SITE_URL}/?lang=${value}`,
      alternates,
    })),
    {
      url: COMMERCIAL_LICENSE_URL,
    },
  ];
}
