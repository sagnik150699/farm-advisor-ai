
import en from '@/locales/en.json';
import es from '@/locales/es.json';
import fr from '@/locales/fr.json';
import de from '@/locales/de.json';
import it from '@/locales/it.json';
import pl from '@/locales/pl.json';
import pt from '@/locales/pt.json';
import uk from '@/locales/uk.json';
import nl from '@/locales/nl.json';
import da from '@/locales/da.json';
import sv from '@/locales/sv.json';
import ro from '@/locales/ro.json';
import bg from '@/locales/bg.json';
import ca from '@/locales/ca.json';
import fi from '@/locales/fi.json';
import ga from '@/locales/ga.json';
import et from '@/locales/et.json';
import hu from '@/locales/hu.json';


export const languages = [
  { value: 'en' as const, labelKey: 'language.en' },
  { value: 'es' as const, labelKey: 'language.es' },
  { value: 'fr' as const, labelKey: 'language.fr' },
  { value: 'de' as const, labelKey: 'language.de' },
  { value: 'it' as const, labelKey: 'language.it' },
  { value: 'pl' as const, labelKey: 'language.pl' },
  { value: 'pt' as const, labelKey: 'language.pt' },
  { value: 'uk' as const, labelKey: 'language.uk' },
  { value: 'nl' as const, labelKey: 'language.nl' },
  { value: 'da' as const, labelKey: 'language.da' },
  { value: 'sv' as const, labelKey: 'language.sv' },
  { value: 'ro' as const, labelKey: 'language.ro' },
  { value: 'bg' as const, labelKey: 'language.bg' },
  { value: 'ca' as const, labelKey: 'language.ca' },
  { value: 'fi' as const, labelKey: 'language.fi' },
  { value: 'ga' as const, labelKey: 'language.ga' },
  { value: 'et' as const, labelKey: 'language.et' },
  { value: 'hu' as const, labelKey: 'language.hu' },
];

export type Language = typeof languages[number]['value'];

export const defaultLanguage: Language = 'en';

/** BCP-47 tags for <html lang> and the browser's speech APIs. */
const htmlLangs: Record<Language, string> = {
  en: 'en-GB',
  es: 'es-ES',
  fr: 'fr-FR',
  de: 'de-DE',
  it: 'it-IT',
  pl: 'pl-PL',
  pt: 'pt-PT',
  uk: 'uk-UA',
  nl: 'nl-NL',
  da: 'da-DK',
  sv: 'sv-SE',
  ro: 'ro-RO',
  bg: 'bg-BG',
  ca: 'ca-ES',
  fi: 'fi-FI',
  ga: 'ga-IE',
  et: 'et-EE',
  hu: 'hu-HU',
};

/** English names, used only to tell the AI which language to answer in. */
const englishNames: Record<Language, string> = {
  en: 'English',
  es: 'Spanish',
  fr: 'French',
  de: 'German',
  it: 'Italian',
  pl: 'Polish',
  pt: 'Portuguese',
  uk: 'Ukrainian',
  nl: 'Dutch',
  da: 'Danish',
  sv: 'Swedish',
  ro: 'Romanian',
  bg: 'Bulgarian',
  ca: 'Catalan',
  fi: 'Finnish',
  ga: 'Irish',
  et: 'Estonian',
  hu: 'Hungarian',
};

export function isLanguage(value: unknown): value is Language {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(htmlLangs, value);
}

export function getHtmlLang(language: Language): string {
  return htmlLangs[language] ?? htmlLangs[defaultLanguage];
}

export function getAiLanguageInstruction(language: string) {
  // Only ever forward a known, safelisted language code into the prompt.
  // Arbitrary caller-supplied strings are never injected as raw text here,
  // since that would let a caller smuggle prompt-injection content through
  // the "language" field.
  const resolvedLanguage = isLanguage(language) ? language : defaultLanguage;

  return `${englishNames[resolvedLanguage]}. Locale tag: ${getHtmlLang(resolvedLanguage)}. Use this language for the entire response, including headings, lists, units, prices, and disclaimers. Prefer the native script for this language.`;
}

export const translations = {
  en,
  es,
  fr,
  de,
  it,
  pl,
  pt,
  uk,
  nl,
  da,
  sv,
  ro,
  bg,
  ca,
  fi,
  ga,
  et,
  hu,
};
