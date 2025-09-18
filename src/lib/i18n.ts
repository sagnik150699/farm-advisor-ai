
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
