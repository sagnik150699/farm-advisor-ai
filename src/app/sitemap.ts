import type { MetadataRoute } from 'next';
import { languages as supportedLanguages } from '@/lib/i18n';

const BASE_URL = 'https://farmadvisorai.codingliquids.com';

export default function sitemap(): MetadataRoute.Sitemap {
  const languages: Record<string, string> = {
    'x-default': BASE_URL,
  };
  supportedLanguages.forEach(({ value }) => {
    languages[value] = value === 'en' ? BASE_URL : `${BASE_URL}/?lang=${value}`;
  });

  const alternates = { languages };

  return [
    {
      url: BASE_URL,
      alternates,
    },
    ...supportedLanguages.map(({ value }) => ({
      url: value === 'en' ? BASE_URL : `${BASE_URL}/?lang=${value}`,
      alternates,
    })),
  ];
}
