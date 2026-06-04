
'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import type { UseFormReturn } from 'react-hook-form';
import { Loader2, Locate, Trees, Volume2, StopCircle, Send, Mic, MicOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { handleCropRecommendation, handleLocationDetails, handleTextToSpeech, handleGuessSoilType, handleFollowUpCropQuestion } from '@/lib/actions';
import { trackAnalyticsEvent } from '@/lib/analytics';
import type { GenerateCropRecommendationsOutput } from '@/ai/flows/generate-crop-recommendations';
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
            (window as any).SpeechRecognition ??
            (window as any).webkitSpeechRecognition;
        if (SpeechRecognition) {
            const recognition = new SpeechRecognition();
            recognition.continuous = false;
            recognition.interimResults = true;
            recognition.lang = language;

            recognition.onresult = (event: any) => {
                const transcript = Array.from(event.results)
                    .map((result: any) => result[0])
                    .map((result) => result.transcript)
                    .join('');
                setFollowUp(prev => ({ ...prev, question: transcript }));
            };

            recognition.onerror = (event: any) => {
                console.error("Speech recognition error", event.error);
                toast({ variant: "destructive", title: t('speechError.title'), description: t('speechError.description') });
                setIsRecording(false);
            };

            recognition.onend = () => {
                setIsRecording(false);
            };

            recognitionRef.current = recognition;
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

        void trackAnalyticsEvent('crop_follow_up_sent', {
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
                void trackAnalyticsEvent('crop_follow_up_success', {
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
                void trackAnalyticsEvent('crop_follow_up_failed');
                toast({
                    variant: 'destructive',
                    title: t('error.title'),
                    description: response.error,
                });
                setFollowUp(prev => ({ ...prev, loading: false }));
            }
        } catch (error) {
            console.error("An unexpected error occurred during follow-up:", error);
            void trackAnalyticsEvent('crop_follow_up_failed');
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

interface CropRecommendationProps {
  form: UseFormReturn<CropRecFormType>;
  loading: boolean;
  setLoading: (loading: boolean) => void;
}

export function CropRecommendation({ form, loading, setLoading }: CropRecommendationProps) {
  const { t, language } = useI18n();
  const reduceMotion = useReducedMotion();
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [loadingAudio, setLoadingAudio] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [result, setResult] = useState<{ cropRecommendations: string } | null>(null);
  const { toast } = useToast();
  const audioRef = useRef<HTMLAudioElement>(null);


  const handleGeoLocation = () => {
    void trackAnalyticsEvent('geolocation_requested');

    if (!navigator.geolocation) {
      void trackAnalyticsEvent('geolocation_failed', {
        reason: 'not_supported',
      });
      toast({
        variant: 'destructive',
        title: t('geolocationNotSupported.title'),
        description: t('geolocationNotSupported.description'),
      });
      return;
    }

    setLoadingLocation(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const locationResponse = await handleLocationDetails({ latitude, longitude });

          if (locationResponse.success && locationResponse.data) {
            const { location, weatherPatterns } = locationResponse.data;
            form.setValue('location', location, { shouldValidate: true });
            form.setValue('weatherPatterns', weatherPatterns, { shouldValidate: true });
            void trackAnalyticsEvent('geolocation_success', {
              location_chars: location.length,
            });
            toast({
              title: t('locationDetected.title'),
              description: t('locationDetected.description'),
            });
            await handleSoilTypeGuess(location);
          } else {
            const errorMsg = locationResponse.error || 'Failed to get location details.';
            console.error("Geolocation API error:", errorMsg);
            void trackAnalyticsEvent('geolocation_failed', {
              reason: 'location_lookup_failed',
            });
            toast({
              variant: 'destructive',
              title: t('error.title'),
              description: errorMsg,
            });
          }
        } catch (apiError: any) {
          console.error("Geolocation API error:", apiError);
          void trackAnalyticsEvent('geolocation_failed', {
            reason: 'location_lookup_exception',
          });
          toast({
            variant: 'destructive',
            title: t('error.title'),
            description: apiError.message || t('geolocationError.descriptionApi'),
          });
        } finally {
          setLoadingLocation(false);
        }
      },
      (error) => {
        console.error(`Geolocation error: Code ${error.code}, Message: ${error.message}`);
        let description = t('geolocationError.description');
        let reason = 'unknown';
        if (error.code === error.PERMISSION_DENIED) {
          description = t('geolocationError.permissionDenied');
          reason = 'permission_denied';
        } else if (error.code === error.TIMEOUT) {
          description = t('geolocationError.timeout');
          reason = 'timeout';
        }
        void trackAnalyticsEvent('geolocation_failed', { reason });
        toast({
          variant: 'destructive',
          title: t('geolocationError.title'),
          description: `${description}`,
        });
        setLoadingLocation(false);
      },
      {
        enableHighAccuracy: false,
        timeout: 120000,
        maximumAge: 0,
      }
    );
  };

  const handleSoilTypeGuess = async (location: string) => {
    if (!location) return;
    try {
      const response = await handleGuessSoilType({ location });
      if (response.success && response.data) {
        const soilType = response.data.soilType;
        form.setValue('soilType', soilType, { shouldValidate: true });
        void trackAnalyticsEvent('soil_type_guess_success', {
          soil_type: soilType,
        });
         toast({
          title: t('soilTypeGuessed.title'),
          description: `${t('soilTypeGuessed.description')} ${t(`soilType.${soilType.toLowerCase().replace(/ and /g, 'And')}`)}`
        });
      } else {
        // Don't show an error toast if soil guess fails, it's a non-critical enhancement
        console.warn("Failed to guess soil type:", response.error);
      }
    } catch (error) {
       console.error("Exception in handleSoilTypeGuess:", error);
    }
  };


  async function onSubmit(values: CropRecFormType) {
    setLoading(true);
    setResult(null);
    void trackAnalyticsEvent('crop_recommendation_requested', {
      location_chars: values.location.trim().length,
      soil_type: values.soilType,
      weather_pattern: values.weatherPatterns,
    });

    try {
        const response = await handleCropRecommendation({...values, language});

        if (response.success && response.data) {
        void trackAnalyticsEvent('crop_recommendation_success');
        setResult(response.data);
        } else {
        console.error("Crop recommendation failed:", response.error);
        void trackAnalyticsEvent('crop_recommendation_failed');
        toast({
            variant: 'destructive',
            title: t('error.title'),
            description: response.error,
        });
        }
    } catch (error) {
        console.error("An unexpected error occurred during crop recommendation:", error);
        void trackAnalyticsEvent('crop_recommendation_failed');
        toast({
            variant: 'destructive',
            title: t('error.title'),
            description: t('error.description'),
        });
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
          <Trees className="w-6 h-6 text-primary" />
          {t('cropRecommendation.title')}
        </CardTitle>
        <CardDescription>
          {t('cropRecommendation.description')}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="mb-3 flex flex-col gap-2 sm:mb-4 sm:flex-row sm:items-end">
                <Button type="button" variant="default" onClick={handleGeoLocation} disabled={loadingLocation} className="w-full sm:w-auto">
                  {loadingLocation ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Locate className="mr-2 h-4 w-4" />
                  )}
                  {t('useMyLocation')}
                </Button>
            </div>
            <div className="grid gap-3 md:grid-cols-3 md:gap-4">
              <FormField
                control={form.control}
                name="location"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('location')}</FormLabel>
                    <FormControl>
                      <Input
                        placeholder={t('location.placeholder')}
                        {...field}
                        onBlur={() => handleSoilTypeGuess(field.value)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="soilType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('soilType.label')}</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder={t('soilType.placeholder')} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Alluvial">{t('soilType.alluvial')}</SelectItem>
                        <SelectItem value="Black">{t('soilType.black')}</SelectItem>
                        <SelectItem value="Red and Yellow">{t('soilType.redAndYellow')}</SelectItem>
                        <SelectItem value="Laterite">{t('soilType.laterite')}</SelectItem>
                        <SelectItem value="Arid">{t('soilType.arid')}</SelectItem>
                        <SelectItem value="Sandy">{t('soilType.sandy')}</SelectItem>
                        <SelectItem value="Clay">{t('soilType.clay')}</SelectItem>
                        <SelectItem value="Loamy">{t('soilType.loamy')}</SelectItem>
                        <SelectItem value="Silt">{t('soilType.silt')}</SelectItem>
                        <SelectItem value="Peaty">{t('soilType.peaty')}</SelectItem>
                        <SelectItem value="Chalky">{t('soilType.chalky')}</SelectItem>
                        <SelectItem value="Saline">{t('soilType.saline')}</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="weatherPatterns"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('weatherPatterns.label')}</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder={t('weatherPatterns.placeholder')} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Tropical Monsoon">{t('weatherPatterns.tropicalMonsoon')}</SelectItem>
                        <SelectItem value="Hot and Dry">{t('weatherPatterns.hotAndDry')}</SelectItem>
                        <SelectItem value="Mild Winter">{t('weatherPatterns.mildWinter')}</SelectItem>
                        <SelectItem value="Semi-Arid">{t('weatherPatterns.semiArid')}</SelectItem>
                        <SelectItem value="Tropical Wet and Dry">{t('weatherPatterns.tropicalWetAndDry')}</SelectItem>
                        <SelectItem value="Humid Subtropical">{t('weatherPatterns.humidSubtropical')}</SelectItem>
                        <SelectItem value="Mediterranean">{t('weatherPatterns.mediterranean')}</SelectItem>
                        <SelectItem value="Temperate Oceanic">{t('weatherPatterns.oceanic')}</SelectItem>
                        <SelectItem value="Humid Continental">{t('weatherPatterns.humidContinental')}</SelectItem>
                        <SelectItem value="Arid Desert">{t('weatherPatterns.aridDesert')}</SelectItem>
                        <SelectItem value="Subarctic">{t('weatherPatterns.subarctic')}</SelectItem>
                        <SelectItem value="Tropical Rainforest">{t('weatherPatterns.tropicalRainforest')}</SelectItem>
                        <SelectItem value="Mountain">{t('weatherPatterns.mountain')}</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <Button type="submit" disabled={loading} className="w-full sm:w-auto">
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {t('getRecommendations')}
            </Button>
          </form>
        </Form>
      </CardContent>
      <AnimatePresence initial={false}>
        {result && result.cropRecommendations && (
          <motion.div
            key="crop-recommendation-result"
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
                    onClick={() => handleReadAloud(result.cropRecommendations)}
                    disabled={loadingAudio}
                    aria-label={t('readAloud')}
                  >
                    {loadingAudio ? <Loader2 className="animate-spin" /> : isPlaying ? <StopCircle /> : <Volume2 />}
                  </Button>
                </div>
                <FollowUpChat recommendation={result.cropRecommendations} />
            </CardFooter>
          </motion.div>
        )}
      </AnimatePresence>
       <audio ref={audioRef} className="hidden" />
    </Card>
  );
}

    

    
