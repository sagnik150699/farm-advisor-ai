import type { MetadataRoute } from 'next';
import { languages as supportedLanguages } from '@/lib/i18n';
import { getLanguageUrl } from '@/lib/localized-href';
import {
  COMMERCIAL_LICENSE_URL,
  LLMS_FULL_TXT_URL,
  LLMS_TXT_URL,
  SITE_URL,
} from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const languages: Record<string, string> = {
    'x-default': SITE_URL,
  };
  supportedLanguages.forEach(({ value }) => {
    languages[value] = getLanguageUrl(value);
  });

  const alternates = { languages };

  return [
    ...supportedLanguages.map(({ value }) => ({
      url: getLanguageUrl(value),
      alternates,
    })),
    {
      url: COMMERCIAL_LICENSE_URL,
    },
    {
      url: LLMS_TXT_URL,
    },
    {
      url: LLMS_FULL_TXT_URL,
    },
  ];
}
