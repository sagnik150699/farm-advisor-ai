'use client';

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
  useCallback,
} from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  translations,
  Language,
  defaultLanguage,
  languages,
} from '@/lib/i18n';

type I18nContextType = {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: string) => string;
};

const I18nContext = createContext<I18nContextType | undefined>(undefined);

function getSupportedLanguage(language: string | null): Language {
  return language && languages.some((l) => l.value === language)
    ? (language as Language)
    : defaultLanguage;
}

export function I18nProvider({
  children,
  initialLanguage = defaultLanguage,
}: {
  children: ReactNode;
  initialLanguage?: Language;
}) {
  const [language, setLanguage] = useState<Language>(initialLanguage);
  const pathname = usePathname();

  // Read ?lang from URL on mount and browser history navigation.
  useEffect(() => {
    const syncLanguageFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      const nextLanguage = getSupportedLanguage(params.get('lang'));
      setLanguage((currentLanguage) =>
        currentLanguage === nextLanguage ? currentLanguage : nextLanguage
      );
    };

    syncLanguageFromUrl();
    window.addEventListener('popstate', syncLanguageFromUrl);
    return () => window.removeEventListener('popstate', syncLanguageFromUrl);
  }, []);

  // Keep <html lang> and URL ?lang in sync with selected language
  const router = useRouter();
  useEffect(() => {
    document.documentElement.lang = language;
    const url = new URL(window.location.href);
    if (language === defaultLanguage) {
      url.searchParams.delete('lang');
    } else if (url.searchParams.get('lang') !== language) {
      url.searchParams.set('lang', language);
    }

    const newRelativeStr = `${url.pathname}${url.search}${url.hash}`;
    const currentRelativeStr = `${window.location.pathname}${window.location.search}${window.location.hash}`;

    if (newRelativeStr !== currentRelativeStr) {
       router.replace(newRelativeStr, { scroll: false });
    }
  }, [language, pathname, router]);

  const t = useCallback(
    (key: string): string => {
      const langTranslations = translations[language] as Record<string, any>;
      const defaultTranslations = translations[defaultLanguage] as Record<string, any>;

      // Check for a literal flat key first (e.g. "location.placeholder" stored as-is)
      if (key in langTranslations) {
        return langTranslations[key] || key;
      }

      // Nested traversal for keys like "soilType.placeholder"
      const keys = key.split('.');
      let result: any = langTranslations;
      for (const k of keys) {
        result = result?.[k];
        if (result === undefined) {
          // Fallback to default language
          if (key in defaultTranslations) {
            return defaultTranslations[key] || key;
          }
          let fallbackResult: any = defaultTranslations;
          for (const fk of keys) {
            fallbackResult = fallbackResult?.[fk];
          }
          return fallbackResult || key;
        }
      }
      return result || key;
    },
    [language]
  );

  return (
    <I18nContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (context === undefined) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return context;
}
