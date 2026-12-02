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

/** Picks the best local voice for `language`, or undefined when the device has none. */
export function pickVoice(
  voices: SpeechSynthesisVoice[],
  language: Language
): SpeechSynthesisVoice | undefined {
  const target = normalizeLang(getHtmlLang(language));
  const primary = target.split('-')[0];
  return (
    voices.find((v) => normalizeLang(v.lang) === target) ||
    voices.find((v) => normalizeLang(v.lang).startsWith(primary + '-')) ||
    voices.find((v) => normalizeLang(v.lang) === primary)
  );
}
