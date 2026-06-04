'use client';

import { useState, useRef, useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import Image from 'next/image';
import { Bug, Leaf, Loader2, Upload, Volume2, StopCircle, FlaskConical, Send, Mic, MicOff, FileUp } from 'lucide-react';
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
import { handlePestIdentification, handleTextToSpeech, handleFollowUpRemedyQuestion } from '@/lib/actions';
import {
  getFileAnalyticsDetails,
  trackAnalyticsEvent,
} from '@/lib/analytics';
import type { IdentifyPestOrDiseaseOutput } from '@/ai/flows/identify-pests-and-diseases';
import { useToast } from '@/hooks/use-toast';
import { Separator } from './ui/separator';
import ReactCrop, { type Crop as CropType, centerCrop, makeAspectCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import { useI18n } from '@/context/i18n-provider';
import { ProductSuggestions } from './product-suggestions';
import { SafeImage } from './safe-image';

function getCroppedImg(
  image: HTMLImageElement,
  crop: CropType,
): Promise<string> {
  const canvas = document.createElement('canvas');
  const scaleX = image.naturalWidth / image.width;
  const scaleY = image.naturalHeight / image.height;
  
  const targetWidth = crop.width;
  const targetHeight = crop.height;
  
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    return Promise.reject(new Error('Failed to get canvas context'));
  }

  const pixelRatio = window.devicePixelRatio || 1;
  canvas.width = targetWidth * pixelRatio;
  canvas.height = targetHeight * pixelRatio;
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  ctx.imageSmoothingQuality = 'high';

  ctx.drawImage(
    image,
    crop.x * scaleX,
    crop.y * scaleY,
    crop.width * scaleX,
    crop.height * scaleY,
    0,
    0,
    targetWidth,
    targetHeight
  );

  return new Promise((resolve) => {
    resolve(canvas.toDataURL('image/jpeg'));
  });
}

interface ChatMessages {
  user: string;
  assistant: string;
}

interface FollowUpState {
  question: string;
  loading: boolean;
  messages: ChatMessages[];
}

const RemedyChat = ({
    diagnosis,
    remedy,
    remedyKind,
}: {
    diagnosis: string;
    remedy: string;
    remedyKind: 'organic' | 'inorganic';
}) => {
    const { t, language } = useI18n();
    const { toast } = useToast();
    const reduceMotion = useReducedMotion();
    const [followUp, setFollowUp] = useState<FollowUpState>({ question: '', loading: false, messages: [] });
    const [loadingAudio, setLoadingAudio] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isRecording, setIsRecording] = useState(false);
    const audioRef = useRef<HTMLAudioElement>(null);
    const recognitionRef = useRef<SpeechRecognition | null>(null);
    const [activeAudio, setActiveAudio] = useState<string | null>(null);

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
                console.error("Speech recognition error", event.error, event.message);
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

        void trackAnalyticsEvent('remedy_follow_up_sent', {
            message_count: followUp.messages.length,
            question_chars: followUp.question.trim().length,
            remedy_kind: remedyKind,
        });
        setFollowUp(prev => ({ ...prev, loading: true }));
        try {
            const response = await handleFollowUpRemedyQuestion({
                diagnosis,
                remedy,
                question: followUp.question,
                language,
            });

            if (response.success && response.data) {
                void trackAnalyticsEvent('remedy_follow_up_success', {
                    message_count: followUp.messages.length + 1,
                    remedy_kind: remedyKind,
                });
                setFollowUp(prev => ({
                    ...prev,
                    loading: false,
                    question: '',
                    messages: [...prev.messages, { user: prev.question, assistant: response.data.answer }],
                }));
            } else {
                console.error("Follow-up remedy question failed:", response.error);
                void trackAnalyticsEvent('remedy_follow_up_failed', {
                    remedy_kind: remedyKind,
                });
                toast({
                    variant: 'destructive',
                    title: t('error.title'),
                    description: response.error,
                });
                setFollowUp(prev => ({ ...prev, loading: false }));
            }
        } catch (error) {
            console.error("An unexpected error occurred during remedy follow-up:", error);
             void trackAnalyticsEvent('remedy_follow_up_failed', {
                remedy_kind: remedyKind,
            });
             toast({
                    variant: 'destructive',
                    title: t('error.title'),
                    description: t('error.description'),
                });
            setFollowUp(prev => ({ ...prev, loading: false }));
        }
    };
    
    const handleReadAloud = async (text: string, audioId: string) => {
        if (isPlaying && activeAudio === audioId && audioRef.current) {
            audioRef.current.pause();
            audioRef.current.currentTime = 0;
            setIsPlaying(false);
            setLoadingAudio(false);
            setActiveAudio(null);
            return;
        }

        setLoadingAudio(true);
        setActiveAudio(audioId);
        try {
            const response = await handleTextToSpeech({ text });
            if (response.success && response.data && audioRef.current) {
                audioRef.current.src = response.data.audioDataUri;
                audioRef.current.play().catch(err => {
                    console.error("Audio play failed", err);
                    toast({ variant: 'destructive', title: t('audioFailed.title'), description: t('audioFailed.description') });
                    setLoadingAudio(false);
                    setActiveAudio(null);
                });
            } else {
                console.error("Text-to-speech failed:", response.error);
                toast({ variant: 'destructive', title: t('audioFailed.title'), description: response.error || t('audioFailed.description') });
                setLoadingAudio(false);
                setActiveAudio(null);
            }
        } catch (error) {
            console.error("An unexpected error occurred during text-to-speech:", error);
            toast({ variant: 'destructive', title: t('audioFailed.title'), description: t('audioFailed.description') });
            setLoadingAudio(false);
            setActiveAudio(null);
        }
    };

    useEffect(() => {
        const audioElement = audioRef.current;
        if (audioElement) {
            const onPlaying = () => { setLoadingAudio(false); setIsPlaying(true); };
            const onEnded = () => { setIsPlaying(false); setActiveAudio(null); };
            const onPause = () => { setIsPlaying(false); setActiveAudio(null);};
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
        <div className="mt-2 w-full space-y-4 rounded-[1.5rem] border border-primary/10 bg-white/70 p-4 shadow-inner shadow-primary/5">
            <div className="flex items-start gap-2">
                <p className="text-sm text-foreground/80 flex-grow">{remedy}</p>
                 <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 shrink-0"
                    onClick={() => handleReadAloud(remedy, 'initial-remedy')}
                    disabled={loadingAudio && activeAudio !== 'initial-remedy'}
                    aria-label={t('readAloud')}
                >
                    {(loadingAudio && activeAudio === 'initial-remedy') ? <Loader2 className="animate-spin" /> : (isPlaying && activeAudio === 'initial-remedy') ? <StopCircle /> : <Volume2 />}
                </Button>
            </div>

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
                      <p className="font-semibold text-sm flex-grow">{t('assistant')}: <span className="font-normal">{msg.assistant}</span></p>
                       <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 shrink-0"
                          onClick={() => handleReadAloud(msg.assistant, `msg-${index}`)}
                          disabled={loadingAudio && activeAudio !== `msg-${index}`}
                          aria-label={t('readAloud')}
                      >
                          {(loadingAudio && activeAudio === `msg-${index}`) ? <Loader2 className="animate-spin" /> : (isPlaying && activeAudio === `msg-${index}`) ? <StopCircle /> : <Volume2 />}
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
              placeholder={t('followUp.placeholder')}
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


export function PestIdentification() {
  const { t, language } = useI18n();
  const reduceMotion = useReducedMotion();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<IdentifyPestOrDiseaseOutput | null>(null);
  const [imgSrc, setImgSrc] = useState('');
  const [fileName, setFileName] = useState('');
  const { toast } = useToast();
  const [crop, setCrop] = useState<CropType>();
  const [completedCrop, setCompletedCrop] = useState<CropType>();
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [loadingAudio, setLoadingAudio] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setCrop(undefined) // Makes crop preview update between images.
      setResult(null);
      setFileName(file.name);
      void trackAnalyticsEvent('plant_image_selected', getFileAnalyticsDetails(file));
      const reader = new FileReader();
      reader.addEventListener('load', () =>
        setImgSrc(reader.result?.toString() || ''),
      )
      reader.readAsDataURL(file);
    }
  };
  
  const onImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    imgRef.current = e.currentTarget;
    const { width, height } = e.currentTarget;
    const newCrop = centerCrop(
      makeAspectCrop(
        {
          unit: '%',
          width: 90,
        },
        1,
        width,
        height
      ),
      width,
      height
    );
    setCrop(newCrop);
    setCompletedCrop(newCrop)
  };

  const handleSubmit = async () => {
    if (!imgSrc) {
      void trackAnalyticsEvent('pest_diagnosis_blocked', {
        reason: 'missing_image',
      });
      toast({
        variant: 'destructive',
        title: t('noImage.title'),
        description: t('noImage.description'),
      });
      return;
    }
    
    setLoading(true);
    setResult(null);
    void trackAnalyticsEvent('pest_diagnosis_requested', {
      has_crop: Boolean(completedCrop?.width && completedCrop?.height),
    });
    
    let imageDataToSubmit = imgSrc;

    // Guard against unset or zero-dimension crop
    if (completedCrop && imgRef.current && completedCrop.width > 0 && completedCrop.height > 0) {
      try {
        const croppedDataUrl = await getCroppedImg(
          imgRef.current,
          completedCrop
        );
        imageDataToSubmit = croppedDataUrl;
      } catch (error) {
        console.error('Cropping failed', error);
        void trackAnalyticsEvent('pest_diagnosis_failed', {
          reason: 'cropping_failed',
        });
        toast({
            variant: 'destructive',
            title: t('croppingFailed.title'),
            description: t('croppingFailed.description'),
        });
        setLoading(false);
        return;
      }
    }

    // Final validation of the image data URI before sending
    if (!imageDataToSubmit || !imageDataToSubmit.startsWith('data:image/')) {
        console.error('Invalid image data URI:', imageDataToSubmit);
        void trackAnalyticsEvent('pest_diagnosis_failed', {
          reason: 'invalid_image_data',
        });
        toast({
            variant: 'destructive',
            title: t('error.title'),
            description: t('noImage.description'),
        });
        setLoading(false);
        return;
    }


    try {
        const response = await handlePestIdentification({ photoDataUri: imageDataToSubmit, language });

        if (response.success && response.data) {
        void trackAnalyticsEvent('pest_diagnosis_success', {
          inorganic_products: response.data.suggestedInorganicProducts?.length || 0,
          organic_products: response.data.suggestedOrganicProducts?.length || 0,
        });
        setResult(response.data);
        } else {
        console.error("Pest identification failed:", response.error);
        void trackAnalyticsEvent('pest_diagnosis_failed', {
          reason: 'diagnosis_failed',
        });
        toast({
            variant: 'destructive',
            title: t('error.title'),
            description: response.error,
        });
        }
    } catch (error: any) {
        console.error("An unexpected error occurred during pest identification:", error);
        void trackAnalyticsEvent('pest_diagnosis_failed', {
          reason: 'diagnosis_exception',
        });
        toast({
            variant: 'destructive',
            title: t('error.title'),
            description: t('error.description'),
        });
    } finally {
        setLoading(false);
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
    <Card className="flex flex-col h-full overflow-hidden">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bug className="w-6 h-6 text-primary" />
          {t('pestIdentification.title')}
        </CardTitle>
        <CardDescription>
          {t('pestIdentification.description')}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-grow flex flex-col gap-4">
        <div className="relative min-h-64 rounded-[1.75rem] border-2 border-dashed border-primary/20 bg-white/55 p-4 text-center">
          <AnimatePresence mode="wait" initial={false}>
            {imgSrc ? (
              <motion.div
                key="pest-preview"
                className="flex h-full min-h-64 items-center justify-center"
                initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
                animate={reduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
              >
                <ReactCrop
                  crop={crop}
                  onChange={(_, percentCrop) => setCrop(percentCrop)}
                  onComplete={(c) => setCompletedCrop(c)}
                  aspect={1}
                  className="max-h-[50vh] w-auto"
                >
                  <Image
                    ref={imgRef}
                    src={imgSrc}
                    alt={t('pestIdentification.cropAlt')}
                    onLoad={onImageLoad}
                    width={800}
                    height={600}
                    style={{ objectFit: 'contain', maxHeight: '50vh' }}
                  />
                </ReactCrop>
              </motion.div>
            ) : (
              <motion.div
                key="pest-empty"
                className="flex h-full min-h-64 flex-col items-center justify-center"
                initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
                animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
              >
                <Upload className="mx-auto h-10 w-10 text-muted-foreground" />
                <p className="mt-2 text-sm text-muted-foreground">
                  {t('pestIdentification.uploadPlaceholder')}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="rounded-[1.5rem] border border-primary/10 bg-white/60 p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="flex min-w-0 flex-col gap-2 sm:min-w-[200px] sm:flex-1 sm:flex-row sm:items-center">
            <Input
              id="file-upload"
              ref={fileInputRef}
              type="file"
              accept="image/*"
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
              {t('chooseFile')}
            </Button>
            <span className="min-w-0 text-sm text-muted-foreground truncate">
              {fileName || t('noFileChosen')}
            </span>
          </div>
          <Button onClick={handleSubmit} disabled={loading || !imgSrc} className="w-full sm:w-auto">
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {t('diagnosePlant')}
          </Button>
          </div>
        </div>
      </CardContent>
      <AnimatePresence initial={false}>
        {result && (
          <motion.div
            key="pest-result"
            className="overflow-hidden"
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            animate={reduceMotion ? { opacity: 1 } : { opacity: 1, height: 'auto' }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: reduceMotion ? 0.01 : 0.5, ease: 'easeOut' }}
          >
            <Separator className="my-0" />
            <CardFooter className="flex-col items-start gap-4 pt-6">
               <div className="w-full rounded-[1.5rem] border border-primary/10 bg-white/60 p-5">
                  <div className="flex items-center justify-between w-full">
                      <h3 className="font-bold text-lg flex items-center gap-2"><Bug className="w-5 h-5"/>{t('diagnosis')}:</h3>
                      <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleReadAloud(result.diagnosis)}
                          disabled={loadingAudio}
                          aria-label={t('readAloud')}
                      >
                          {loadingAudio ? <Loader2 className="animate-spin" /> : isPlaying ? <StopCircle /> : <Volume2 />}
                      </Button>
                  </div>
                  <p className="text-sm text-foreground/80 mt-1">{result.diagnosis}</p>
                   <p className="text-xs text-muted-foreground mt-2 italic">{result.disclaimer}</p>
              </div>
              <div className="w-full">
                <h3 className="font-bold text-lg flex items-center gap-2"><Leaf className="w-5 h-5"/>{t('organicRemedies')}:</h3>
                <RemedyChat diagnosis={result.diagnosis} remedy={result.organicRemedies} remedyKind="organic" />
                {result.suggestedOrganicProducts && result.suggestedOrganicProducts.length > 0 && (
                  <ProductSuggestions products={result.suggestedOrganicProducts} />
                )}
              </div>
              <div className="w-full">
                <h3 className="font-bold text-lg flex items-center gap-2"><FlaskConical className="w-5 h-5"/>{t('inorganicRemedies')}:</h3>
                <RemedyChat diagnosis={result.diagnosis} remedy={result.inorganicRemedies} remedyKind="inorganic" />
                 {result.suggestedInorganicProducts && result.suggestedInorganicProducts.length > 0 && (
                  <ProductSuggestions products={result.suggestedInorganicProducts} />
                )}
              </div>
            </CardFooter>
          </motion.div>
        )}
      </AnimatePresence>
       <audio ref={audioRef} className="hidden" />
    </Card>
  );
}
