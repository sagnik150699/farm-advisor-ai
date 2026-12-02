'use client';

/**
 * @fileOverview Shared "read aloud" behaviour for recommendation and remedy text.
 *
 * Uses only the browser's built-in speechSynthesis: free, instant, and this
 * site's servers generate no audio. If the device has no voice for the active
 * language, the visitor is told that audio is unavailable.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { useI18n } from '@/context/i18n-provider';
import { chunkText, pickVoice } from '@/lib/speech';

export const DEFAULT_AUDIO_ID = 'default';

export function useReadAloud() {
  const { t, language } = useI18n();
  const { toast } = useToast();

  const [isLoading, setIsLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);

  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  // Bumped on every stop/new request so late callbacks from a cancelled
  // utterance can be ignored.
  const generationRef = useRef(0);
  const activeIdRef = useRef<string | null>(null);
  const busyRef = useRef(false);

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
    resetState();
  }, [resetState]);

  const notifyFailure = useCallback(() => {
    toast({
      variant: 'destructive',
      title: t('audioFailed.title'),
      description: t('audioFailed.description'),
    });
  }, [t, toast]);

  /**
   * Speaks via the Web Speech API. Stays fully synchronous up to the
   * `speak()` call, because iOS Safari only honours it inside the user gesture.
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

      const chunks = chunkText(text);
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
          console.error('Speech synthesis failed', event.error);
          resetState();
          notifyFailure();
        };

        window.speechSynthesis.speak(utterance);
      });

      return true;
    },
    [language, notifyFailure, resetState]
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

      if (!speakLocally(text, generation)) {
        resetState();
        notifyFailure();
      }
    },
    [notifyFailure, resetState, speakLocally, stop]
  );

  return { readAloud, stop, isLoading, isPlaying, activeId };
}
