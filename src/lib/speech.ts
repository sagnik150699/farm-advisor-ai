import { getHtmlLang, type Language } from '@/lib/i18n';

/**
 * Pure helpers for read-aloud with the browser's own speech voices, kept apart
 * from the React hook so they can be unit-tested without a DOM.
 */

// Browsers cut a long utterance off part-way (Chrome stops after roughly
// fifteen seconds with some voices), so text is spoken in short pieces.
const SPEECH_CHUNK_LIMIT = 200;

export function chunkText(text: string, limit = SPEECH_CHUNK_LIMIT): string[] {
  const trimmed = text.trim();
  if (trimmed.length <= limit) return trimmed ? [trimmed] : [];
  const chunks: string[] = [];
  let rest = trimmed;
  while (rest.length > limit) {
    const head = rest.slice(0, limit);
    // Prefer a sentence boundary, then a space.
    let cut = Math.max(
      head.lastIndexOf('. '),
      head.lastIndexOf('! '),
      head.lastIndexOf('? '),
      head.lastIndexOf('\n')
    );
    if (cut < limit * 0.5) cut = head.lastIndexOf(' ');
    cut = cut <= 0 ? limit : cut + 1;
    chunks.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }
  if (rest) chunks.push(rest);
  return chunks;
}

function normalizeLang(lang: string): string {
  return lang.toLowerCase().replace('_', '-');
}

// When a device has no voice for a language, the closest relative it does
// have still reads the text, with an accent. Free, and better than silence.
// Each list holds language codes a browser may report, nearest first.
const RELATED_VOICES: Partial<Record<Language, string[]>> = {
  ro: ['it', 'es', 'ca', 'pt'],
  ca: ['es', 'it', 'pt', 'fr'],
  es: ['ca', 'it', 'pt'],
  pt: ['es', 'it', 'ca'],
  it: ['es', 'ca', 'ro'],
  fr: ['ca', 'it', 'es'],
  nl: ['af', 'de'],
  de: ['nl'],
  da: ['nb', 'no', 'sv'],
  sv: ['nb', 'no', 'da'],
  et: ['fi'],
  fi: ['et'],
  pl: ['cs', 'sk'],
  uk: ['bg', 'ru'],
  bg: ['mk', 'ru', 'uk'],
};

function findVoice(voices: SpeechSynthesisVoice[], tag: string): SpeechSynthesisVoice | undefined {
  const target = normalizeLang(tag);
  const primary = target.split('-')[0];
  return (
    voices.find((v) => normalizeLang(v.lang) === target) ||
    voices.find((v) => normalizeLang(v.lang).startsWith(primary + '-')) ||
    voices.find((v) => normalizeLang(v.lang) === primary)
  );
}

/**
 * Picks the best local voice for `language`: its own voice, or else the
 * closest related one. Undefined when the device has neither.
 */
export function pickVoice(
  voices: SpeechSynthesisVoice[],
  language: Language
): SpeechSynthesisVoice | undefined {
  const own = findVoice(voices, getHtmlLang(language));
  if (own) return own;
  for (const code of RELATED_VOICES[language] ?? []) {
    const related = findVoice(voices, code);
    if (related) return related;
  }
  return undefined;
}
