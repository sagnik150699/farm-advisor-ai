'use client';

/**
 * @fileOverview Shared "read aloud" behaviour for recommendation and remedy text.
 *
 * Browser-first: if the visitor's device has a Web Speech voice for the active
 * language we speak locally — instant, free, and zero bytes over the wire.
 * Only when no local voice exists do we fall back to the Gemini TTS flow, which
 * returns an uncompressed WAV data URI (~48 KB per second of audio).
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { handleTextToSpeech } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import { useI18n } from '@/context/i18n-provider';

export const DEFAULT_AUDIO_ID = 'default';

/**
 * Chrome silently truncates utterances longer than ~15s, so we queue the text
 * as sentence-aligned chunks instead of one long utterance.
 */
const MAX_CHUNK_CHARS = 180;

function chunkForSpeech(text: string): string[] {
  const sentences = text.match(/[^.!?\n]+[.!?]*\s*|\n+/g) ?? [text];
  const chunks: string[] = [];
  let current = '';

  for (const sentence of sentences) {
    if (current && current.length + sentence.length > MAX_CHUNK_CHARS) {
      chunks.push(current);
      current = '';
    }
    // A single sentence can still exceed the budget; split it on whitespace.
    if (sentence.length > MAX_CHUNK_CHARS) {
      for (const word of sentence.split(/\s+/)) {
        if (current.length + word.length + 1 > MAX_CHUNK_CHARS) {
          chunks.push(current);
          current = '';
        }
        current += (current ? ' ' : '') + word;
      }
    } else {
      current += sentence;
    }
  }

  if (current.trim()) chunks.push(current);
  return chunks.filter((chunk) => chunk.trim().length > 0);
}

/** Picks the best local voice for `language`, or null when the device has none. */
function pickVoice(voices: SpeechSynthesisVoice[], language: string): SpeechSynthesisVoice | null {
  const matches = voices.filter(
    (voice) => voice.lang?.toLowerCase().split(/[-_]/)[0] === language.toLowerCase()
  );
  if (matches.length === 0) return null;
  return (
    matches.find((voice) => voice.default) ??
    matches.find((voice) => voice.localService) ??
    matches[0]
  );
}

export function useReadAloud() {
  const { t, language } = useI18n();
  const { toast } = useToast();

  const [isLoading, setIsLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement>(null);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  // Bumped on every stop/new request so late callbacks from a cancelled
  // utterance or an in-flight Gemini request can be ignored.
  const generationRef = useRef(0);
  const activeIdRef = useRef<string | null>(null);
  const busyRef = useRef(false);
  // Generation the <audio> element is currently serving. `pause()` fires its
  // event asynchronously, so without this a stopped clip can clear the state
  // of the request that replaced it.
  const audioGenerationRef = useRef(-1);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;

    const loadVoices = () => {
      voicesRef.current = window.speechSynthesis.getVoices();
    };
    loadVoices();
    window.speechSynthesis.addEventListener('voiceschanged', loadVoices);

    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
      window.speechSynthesis.cancel();
    };
  }, []);

  const resetState = useCallback(() => {
    busyRef.current = false;
    activeIdRef.current = null;
    setIsLoading(false);
    setIsPlaying(false);
    setActiveId(null);
  }, []);

  const stop = useCallback(() => {
    generationRef.current += 1;
    // Chrome can drop an utterance queued in the same tick as a no-op cancel().
    if (
      typeof window !== 'undefined' &&
      window.speechSynthesis &&
      (window.speechSynthesis.speaking || window.speechSynthesis.pending)
    ) {
      window.speechSynthesis.cancel();
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    resetState();
  }, [resetState]);

  const notifyFailure = useCallback(
    (description?: string) => {
      toast({
        variant: 'destructive',
        title: t('audioFailed.title'),
        description: description || t('audioFailed.description'),
      });
    },
    [t, toast]
  );

  /**
   * Speaks via the Web Speech API. Must stay fully synchronous up to the
   * `speak()` call — iOS Safari only honours it inside the user gesture.
   * Returns false when the device has no voice for the active language.
   */
  const speakLocally = useCallback(
    (text: string, generation: number): boolean => {
      if (typeof window === 'undefined' || !window.speechSynthesis) return false;

      // Chrome populates the list lazily; re-read in case `voiceschanged`
      // has not fired yet on this page load.
      if (voicesRef.current.length === 0) {
        voicesRef.current = window.speechSynthesis.getVoices();
      }
      const voice = pickVoice(voicesRef.current, language);
      if (!voice) return false;

      const chunks = chunkForSpeech(text);
      if (chunks.length === 0) return false;

      chunks.forEach((chunk, index) => {
        const utterance = new SpeechSynthesisUtterance(chunk);
        utterance.voice = voice;
        utterance.lang = voice.lang;

        if (index === 0) {
          utterance.onstart = () => {
            if (generationRef.current !== generation) return;
            setIsLoading(false);
            setIsPlaying(true);
          };
        }
        if (index === chunks.length - 1) {
          utterance.onend = () => {
            if (generationRef.current !== generation) return;
            resetState();
          };
        }
        utterance.onerror = (event) => {
          if (generationRef.current !== generation) return;
          // `cancel()` surfaces as an error on some browsers; not worth a toast.
          if (event.error === 'interrupted' || event.error === 'canceled') return;
          console.error('Local speech synthesis failed', event.error);
          resetState();
          notifyFailure();
        };

        window.speechSynthesis.speak(utterance);
      });

      return true;
    },
    [language, notifyFailure, resetState]
  );

  /** Server-rendered Gemini audio, used only when no local voice exists. */
  const speakWithGemini = useCallback(
    async (text: string, generation: number) => {
      try {
        const response = await handleTextToSpeech({ text });
        if (generationRef.current !== generation) return;

        if (!response.success || !response.data || !audioRef.current) {
          console.error('Text-to-speech failed:', response.error);
          resetState();
          notifyFailure(response.error);
          return;
        }

        audioGenerationRef.current = generation;
        audioRef.current.src = response.data.audioDataUri;
        audioRef.current.play().catch((error) => {
          if (generationRef.current !== generation) return;
          console.error('Audio play failed', error);
          resetState();
          notifyFailure();
        });
      } catch (error) {
        if (generationRef.current !== generation) return;
        console.error('An unexpected error occurred during text-to-speech:', error);
        resetState();
        notifyFailure();
      }
    },
    [notifyFailure, resetState]
  );

  const readAloud = useCallback(
    (text: string, id: string = DEFAULT_AUDIO_ID) => {
      // Second press on the same button stops playback.
      if (busyRef.current && activeIdRef.current === id) {
        stop();
        return;
      }

      stop();
      const generation = generationRef.current;
      busyRef.current = true;
      activeIdRef.current = id;
      setActiveId(id);
      setIsLoading(true);

      if (speakLocally(text, generation)) return;
      void speakWithGemini(text, generation);
    },
    [speakLocally, speakWithGemini, stop]
  );

  useEffect(() => {
    const audioElement = audioRef.current;
    if (!audioElement) return;

    const isCurrent = () => audioGenerationRef.current === generationRef.current;
    const onPlaying = () => {
      if (!isCurrent()) return;
      setIsLoading(false);
      setIsPlaying(true);
    };
    const onEnded = () => {
      if (isCurrent()) resetState();
    };
    const onPause = () => {
      if (isCurrent()) resetState();
    };

    audioElement.addEventListener('playing', onPlaying);
    audioElement.addEventListener('ended', onEnded);
    audioElement.addEventListener('pause', onPause);

    return () => {
      audioElement.removeEventListener('playing', onPlaying);
      audioElement.removeEventListener('ended', onEnded);
      audioElement.removeEventListener('pause', onPause);
    };
  }, [resetState]);

  return { readAloud, stop, isLoading, isPlaying, activeId, audioRef };
}
