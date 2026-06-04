
'use client';

import { useState, useRef, useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import type { UseFormReturn } from 'react-hook-form';
import { Loader2, Locate, Trees, Volume2, StopCircle, Send, Mic, MicOff, FileUp, ClipboardCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { handleCompleteRecommendation, handleTextToSpeech, handleFollowUpCropQuestion } from '@/lib/actions';
import {
  getFileAnalyticsDetails,
  trackAnalyticsEvent,
} from '@/lib/analytics';
import { useToast } from '@/hooks/use-toast';
import { Separator } from './ui/separator';
import { useI18n } from '@/context/i18n-provider';
import type { CropRecFormType } from '@/app/HomeClient';

interface ChatMessages {
  user: string;
  assistant: string;
}

interface FollowUpState {
  question: string;
  loading: boolean;
  messages: ChatMessages[];
}

const FollowUpChat = ({ recommendation }: { recommendation: string }) => {
    const { t, language } = useI18n();
    const { toast } = useToast();
    const reduceMotion = useReducedMotion();
    const [followUp, setFollowUp] = useState<FollowUpState>({ question: '', loading: false, messages: [] });
    const [loadingAudio, setLoadingAudio] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isRecording, setIsRecording] = useState(false);
    const audioRef = useRef<HTMLAudioElement>(null);
    const recognitionRef = useRef<SpeechRecognition | null>(null);

     useEffect(() => {
        const SpeechRecognition =
            (window as WindowWithSpeechRecognition).SpeechRecognition ??
            (window as WindowWithSpeechRecognition).webkitSpeechRecognition;
        if (SpeechRecognition) {
            recognitionRef.current = new SpeechRecognition();
            recognitionRef.current.continuous = false;
            recognitionRef.current.interimResults = true;
            recognitionRef.current.lang = language;

            recognitionRef.current.onresult = (event: any) => {
                const transcript = Array.from(event.results)
                    .map((result: any) => result[0])
                    .map((result) => result.transcript)
                    .join('');
                setFollowUp(prev => ({ ...prev, question: transcript }));
            };

            recognitionRef.current.onerror = (event: any) => {
                console.error("Speech recognition error", event.error);
                toast({ variant: "destructive", title: t('speechError.title'), description: t('speechError.description') });
                setIsRecording(false);
            };

            recognitionRef.current.onend = () => {
                setIsRecording(false);
            };
        }
    }, [language, t, toast]);
    
    const handleVoiceInput = () => {
        if (!recognitionRef.current) {
            toast({ variant: "destructive", title: t('speechNotSupported.title'), description: t('speechNotSupported.description')});
            return;
        }

        if (isRecording) {
            recognitionRef.current.stop();
            setIsRecording(false);
        } else {
            recognitionRef.current.start();
            setIsRecording(true);
        }
    };


    const handleFollowUpSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!followUp.question.trim()) return;

        void trackAnalyticsEvent('complete_follow_up_sent', {
            message_count: followUp.messages.length,
            question_chars: followUp.question.trim().length,
        });
        setFollowUp(prev => ({ ...prev, loading: true }));

        try {
            const response = await handleFollowUpCropQuestion({
                recommendation,
                question: followUp.question,
                language,
            });

            if (response.success && response.data) {
                void trackAnalyticsEvent('complete_follow_up_success', {
                    message_count: followUp.messages.length + 1,
                });
                setFollowUp(prev => ({
                    ...prev,
                    loading: false,
                    question: '',
                    messages: [...prev.messages, { user: prev.question, assistant: response.data.answer }],
                }));
            } else {
                 console.error("Follow-up question failed:", response.error);
                void trackAnalyticsEvent('complete_follow_up_failed');
                toast({
                    variant: 'destructive',
                    title: t('error.title'),
                    description: response.error,
                });
                setFollowUp(prev => ({ ...prev, loading: false }));
            }
        } catch (error) {
            console.error("An unexpected error occurred during follow-up:", error);
            void trackAnalyticsEvent('complete_follow_up_failed');
            toast({
                variant: 'destructive',
                title: t('error.title'),
                description: t('error.description'),
            });
            setFollowUp(prev => ({ ...prev, loading: false }));
        }
    };
    
    const handleReadAloud = async (text: string) => {
        if (isPlaying && audioRef.current) {
            audioRef.current.pause();
            audioRef.current.currentTime = 0;
            setIsPlaying(false);
            setLoadingAudio(false);
            return;
        }

        setLoadingAudio(true);
        try {
            const response = await handleTextToSpeech({ text });
            if (response.success && response.data && audioRef.current) {
                audioRef.current.src = response.data.audioDataUri;
                audioRef.current.play().catch(err => {
                    console.error("Audio play failed", err);
                    toast({ variant: 'destructive', title: t('audioFailed.title'), description: t('audioFailed.description') });
                    setLoadingAudio(false);
                });
            } else {
                console.error("Text-to-speech failed:", response.error);
                toast({ variant: 'destructive', title: t('audioFailed.title'), description: response.error || t('audioFailed.description') });
                setLoadingAudio(false);
            }
        } catch(error) {
            console.error("An unexpected error occurred during text-to-speech:", error);
            toast({
                variant: 'destructive',
                title: t('audioFailed.title'),
                description: t('audioFailed.description'),
            });
            setLoadingAudio(false);
        }
    };

    useEffect(() => {
        const audioElement = audioRef.current;
        if (audioElement) {
            const onPlaying = () => { setLoadingAudio(false); setIsPlaying(true); };
            const onEnded = () => setIsPlaying(false);
            const onPause = () => setIsPlaying(false);
            audioElement.addEventListener('playing', onPlaying);
            audioElement.addEventListener('ended', onEnded);
            audioElement.addEventListener('pause', onPause);
            return () => {
                audioElement.removeEventListener('playing', onPlaying);
                audioElement.removeEventListener('ended', onEnded);
                audioElement.removeEventListener('pause', onPause);
            };
        }
    }, []);

    return (
        <div className="mt-4 w-full space-y-4 rounded-[1.5rem] border border-primary/10 bg-white/70 p-4 shadow-inner shadow-primary/5">
          <p className="text-sm text-foreground/80 whitespace-pre-wrap">{recommendation}</p>

          <AnimatePresence initial={false}>
            {followUp.messages.length > 0 && (
              <motion.div
                className="space-y-4"
                initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
                animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
              >
                {followUp.messages.map((msg, index) => (
                  <motion.div
                    key={`${msg.user}-${index}`}
                    className="space-y-2 rounded-[1.25rem] border border-white/70 bg-white/75 p-4"
                    initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 14, filter: 'blur(8px)' }}
                    animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, filter: 'blur(0px)' }}
                    transition={{ delay: reduceMotion ? 0 : index * 0.05 }}
                  >
                    <p className="font-semibold text-sm">{t('you')}: <span className="font-normal">{msg.user}</span></p>
                    <div className="flex items-start gap-2">
                      <p className="font-semibold text-sm">{t('assistant')}: <span className="font-normal">{msg.assistant}</span></p>
                       <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 shrink-0"
                          onClick={() => handleReadAloud(msg.assistant)}
                          disabled={loadingAudio}
                          aria-label={t('readAloud')}
                      >
                          {loadingAudio ? <Loader2 className="animate-spin" /> : isPlaying ? <StopCircle /> : <Volume2 />}
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleFollowUpSubmit} className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <Input
              type="text"
              value={followUp.question}
              onChange={(e) => setFollowUp(prev => ({ ...prev, question: e.target.value }))}
              placeholder={t('followUp.placeholderRecommendation')}
              className="flex-grow"
              disabled={followUp.loading}
            />
            <Button type="submit" size="icon" disabled={followUp.loading || !followUp.question.trim()}>
              {followUp.loading ? <Loader2 className="animate-spin" /> : <Send />}
            </Button>
            <Button type="button" size="icon" variant={isRecording ? "destructive" : "outline"} onClick={handleVoiceInput} disabled={followUp.loading} aria-label={isRecording ? t('stopRecording') : t('startRecording')}>
              {isRecording ? <MicOff /> : <Mic />}
            </Button>
          </form>
           <audio ref={audioRef} className="hidden" />
        </div>
    )
}

interface CompleteRecommendationProps {
  form: UseFormReturn<CropRecFormType>;
}

export function CompleteRecommendation({ form }: CompleteRecommendationProps) {
  const { t, language } = useI18n();
  const reduceMotion = useReducedMotion();
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState('');
  const [result, setResult] = useState<{ recommendation: string; disclaimer: string } | null>(null);
  const { toast } = useToast();
  const audioRef = useRef<HTMLAudioElement>(null);
  const [loadingAudio, setLoadingAudio] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
        if (selectedFile.size > 4 * 1024 * 1024) { // 4MB limit
            void trackAnalyticsEvent('soil_report_select_failed', {
                reason: 'file_too_large',
                size_kb: Math.round(selectedFile.size / 1024),
            });
            toast({
                variant: 'destructive',
                title: t('fileTooLarge.title'),
                description: t('fileTooLarge.description'),
            });
            return;
        }
        setFile(selectedFile);
        setFileName(selectedFile.name);
        setResult(null);
        void trackAnalyticsEvent('soil_report_selected', getFileAnalyticsDetails(selectedFile));
    }
  };

  const fileToDataUri = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
  }

  async function onSubmit() {
    if (!file) {
        void trackAnalyticsEvent('complete_recommendation_blocked', {
            reason: 'missing_file',
        });
        toast({ variant: 'destructive', title: t('noFile.title'), description: t('noFile.description') });
        return;
    }
    const location = form.getValues('location');
    if (!location) {
        void trackAnalyticsEvent('complete_recommendation_blocked', {
            reason: 'missing_location',
        });
        toast({ variant: 'destructive', title: t('noLocation.title'), description: t('noLocation.description') });
        return;
    }

    setLoading(true);
    setResult(null);
    void trackAnalyticsEvent('complete_recommendation_requested', {
        location_chars: location.trim().length,
        ...getFileAnalyticsDetails(file),
    });

    try {
        const soilTestReportDataUri = await fileToDataUri(file);
        const response = await handleCompleteRecommendation({ soilTestReportDataUri, location, language });

        if (response.success && response.data) {
            void trackAnalyticsEvent('complete_recommendation_success');
            setResult(response.data);
        } else {
            console.error("Complete recommendation failed:", response.error);
            void trackAnalyticsEvent('complete_recommendation_failed');
            toast({
                variant: 'destructive',
                title: t('error.title'),
                description: response.error,
            });
        }
    } catch (error) {
        console.error("Error processing file or API call:", error);
        void trackAnalyticsEvent('complete_recommendation_failed');
        toast({ variant: 'destructive', title: t('error.title'), description: 'An unexpected error occurred.' });
    } finally {
        setLoading(false);
    }
  }
  
  const handleReadAloud = async (text: string) => {
     if (isPlaying && audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsPlaying(false);
      setLoadingAudio(false);
      return;
    }
    
    setLoadingAudio(true);
    try {
      const response = await handleTextToSpeech({ text });
      if (response.success && response.data && audioRef.current) {
          audioRef.current.src = response.data.audioDataUri;
          audioRef.current.play().catch(e => {
            console.error("Audio play failed", e)
            toast({
              variant: 'destructive',
              title: t('audioFailed.title'),
              description: t('audioFailed.description'),
          });
          setLoadingAudio(false);
          });
      } else {
          console.error("Text-to-speech failed:", response.error);
          toast({
              variant: 'destructive',
              title: t('audioFailed.title'),
              description: response.error || t('audioFailed.description'),
          });
          setLoadingAudio(false);
      }
    } catch (error) {
      console.error("An unexpected error occurred during text-to-speech:", error);
      toast({
            variant: 'destructive',
            title: t('audioFailed.title'),
            description: t('audioFailed.description'),
      });
      setLoadingAudio(false);
    }
  };
  
  useEffect(() => {
    const audioElement = audioRef.current;
    if (audioElement) {
      const onPlaying = () => {
        setIsPlaying(true);
        setLoadingAudio(false);
      };
      const onEnded = () => setIsPlaying(false);
      const onPause = () => setIsPlaying(false);

      audioElement.addEventListener('playing', onPlaying);
      audioElement.addEventListener('ended', onEnded);
      audioElement.addEventListener('pause', onPause);

      return () => {
        audioElement.removeEventListener('playing', onPlaying);
        audioElement.removeEventListener('ended', onEnded);
        audioElement.removeEventListener('pause', onPause);
      };
    }
  }, []);

  return (
    <Card className="overflow-hidden">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ClipboardCheck className="w-6 h-6 text-primary" />
          {t('completeRecommendation.title')}
        </CardTitle>
        <CardDescription>
          {t('completeRecommendation.description')}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
            <div className="rounded-[1.5rem] border border-primary/10 bg-white/60 p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                <div className="flex min-w-0 flex-col gap-2 sm:min-w-[200px] sm:flex-1 sm:flex-row sm:items-center">
                  <Input
                    id="report-upload"
                    ref={fileInputRef}
                    type="file"
                    accept="image/*,application/pdf"
                    onChange={handleFileChange}
                    className="hidden"
                    disabled={loading}
                    />
                    <Button
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={loading}
                    className="w-full flex-shrink-0 sm:w-auto"
                    >
                    <FileUp className="mr-2 h-4 w-4" />
                    {t('completeRecommendation.uploadButton')}
                    </Button>
                    <span className="min-w-0 text-sm text-muted-foreground truncate">
                    {fileName || t('noFileChosen')}
                    </span>
                </div>
                <Button onClick={onSubmit} disabled={loading || !file} className="w-full sm:w-auto">
                    {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {t('getRecommendations')}
                </Button>
              </div>
            </div>
        </div>
      </CardContent>
      <AnimatePresence initial={false}>
        {result && result.recommendation && (
          <motion.div
            key="complete-recommendation-result"
            className="overflow-hidden"
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            animate={reduceMotion ? { opacity: 1 } : { opacity: 1, height: 'auto' }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: reduceMotion ? 0.01 : 0.45, ease: 'easeOut' }}
          >
            <Separator className="my-4" />
            <CardFooter className="flex-col items-start gap-2">
                <div className="flex items-center justify-between w-full">
                  <h3 className="font-bold text-lg">{t('ourRecommendation')}</h3>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleReadAloud(result.recommendation + '\n\n' + result.disclaimer)}
                    disabled={loadingAudio}
                    aria-label={t('readAloud')}
                  >
                    {loadingAudio ? <Loader2 className="animate-spin" /> : isPlaying ? <StopCircle /> : <Volume2 />}
                  </Button>
                </div>
                <FollowUpChat recommendation={result.recommendation + '\n\n' + result.disclaimer} />
            </CardFooter>
          </motion.div>
        )}
      </AnimatePresence>
       <audio ref={audioRef} className="hidden" />
    </Card>
  );
}
