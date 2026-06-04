import { SITE_URL } from './site';
import { defaultLanguage, languages, type Language } from './i18n';

const LANGUAGE_VALUES = new Set(languages.map(({ value }) => value));
const LOCALIZED_PATHS = new Set(['/', '/commercial-license']);

function removeLocalePrefix(pathname: string) {
  const segments = pathname.split('/').filter(Boolean);
  const firstSegment = segments[0];

  if (!firstSegment || !LANGUAGE_VALUES.has(firstSegment as Language)) {
    return pathname || '/';
  }

  const pathWithoutLocale = `/${segments.slice(1).join('/')}`;
  return pathWithoutLocale === '/' ? '/' : pathWithoutLocale.replace(/\/$/, '');
}

export function getLanguagePath(language: Language) {
  return language === defaultLanguage ? '/' : `/${language}`;
}

export function getLanguageUrl(language: Language) {
  const path = getLanguagePath(language);
  return path === '/' ? SITE_URL : `${SITE_URL}${path}`;
}

export function getLocalizedHref(href: string, language: Language) {
  if (!href.startsWith('/') || href.startsWith('//')) {
    return href;
  }

  const url = new URL(href, 'https://farmadvisorai.local');
  const canonicalPath = removeLocalePrefix(url.pathname);

  url.searchParams.delete('lang');

  if (!LOCALIZED_PATHS.has(canonicalPath)) {
    return `${canonicalPath}${url.search}${url.hash}`;
  }

  const localizedPath =
    language === defaultLanguage
      ? canonicalPath
      : canonicalPath === '/'
        ? `/${language}`
        : `/${language}${canonicalPath}`;

  return `${localizedPath}${url.search}${url.hash}`;
}

export function getLocalizedUrl(href: string, language: Language) {
  return `${SITE_URL}${getLocalizedHref(href, language)}`;
}
