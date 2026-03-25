import type { MetadataRoute } from 'next';
import { languages as supportedLanguages } from '@/lib/i18n';

const BASE_URL = 'https://farmadvisorai.codingliquids.com';

export default function sitemap(): MetadataRoute.Sitemap {
  // Build alternates from the actual supported languages in i18n.ts
  const languages: Record<string, string> = {
    'x-default': BASE_URL,
  };
  supportedLanguages.forEach(({ value }) => {
    languages[value] = `${BASE_URL}/?lang=${value}`;
  });

  return [
    {
      url: BASE_URL,
      lastModified: new Date(),
      alternates: {
        languages,
      },
    },
  ];
}
