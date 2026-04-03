'use client';

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
  useCallback,
} from 'react';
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

export function I18nProvider({
  children,
  initialLanguage = defaultLanguage,
}: {
  children: ReactNode;
  initialLanguage?: Language;
}) {
  const [language, setLanguage] = useState<Language>(initialLanguage);

  // Read ?lang from URL on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const langParam = params.get('lang');
    if (langParam && languages.some((l) => l.value === langParam) && langParam !== language) {
      setLanguage(langParam as Language);
    }
  }, [language]);

  // Keep <html lang> and URL ?lang in sync with selected language
  useEffect(() => {
    document.documentElement.lang = language;
    const url = new URL(window.location.href);
    if (language === defaultLanguage) {
      url.searchParams.delete('lang');
    } else if (url.searchParams.get('lang') !== language) {
      url.searchParams.set('lang', language);
    }

    if (url.toString() !== window.location.href) {
      window.history.replaceState({}, '', url.toString());
    }
  }, [language]);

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
