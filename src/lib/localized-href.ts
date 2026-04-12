import { defaultLanguage, type Language } from './i18n';

export function getLocalizedHref(href: string, language: Language) {
  if (!href.startsWith('/') || href.startsWith('//')) {
    return href;
  }

  const url = new URL(href, 'https://farmadvisorai.local');

  if (language === defaultLanguage) {
    url.searchParams.delete('lang');
  } else {
    url.searchParams.set('lang', language);
  }

  return `${url.pathname}${url.search}${url.hash}`;
}
