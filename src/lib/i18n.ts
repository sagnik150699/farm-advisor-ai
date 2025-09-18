
import en from '@/locales/en.json';
import es from '@/locales/es.json';
import fr from '@/locales/fr.json';
import de from '@/locales/de.json';
import it from '@/locales/it.json';

export const languages = [
  { value: 'en' as const, labelKey: 'language.en' },
  { value: 'es' as const, labelKey: 'language.es' },
  { value: 'fr' as const, labelKey: 'language.fr' },
  { value: 'de' as const, labelKey: 'language.de' },
  { value: 'it' as const, labelKey: 'language.it' },
];

export type Language = typeof languages[number]['value'];

export const defaultLanguage: Language = 'en';

export const translations = {
  en,
  es,
  fr,
  de,
  it,
};
