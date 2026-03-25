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

  const lastModified = new Date();
  const alternates = { languages };

  // Root URL entry + one entry per language URL so each is separately discoverable
  return [
    { url: BASE_URL, lastModified, alternates },
    ...supportedLanguages.map(({ value }) => ({
      url: `${BASE_URL}/?lang=${value}`,
      lastModified,
      alternates,
    })),
  ];
}
