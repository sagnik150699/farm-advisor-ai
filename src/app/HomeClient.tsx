'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, Locate, MapPin } from 'lucide-react';
import { Header } from "@/components/header";
import { CropRecommendation } from "@/components/crop-recommendation";
import { PestIdentification } from "@/components/pest-identification";
import { WeatherReport } from "@/components/weather-report";
import { MarketPrices } from "@/components/market-prices";
import { CompleteRecommendation } from '@/components/complete-recommendation';
import { Button } from '@/components/ui/button';
import { MotionReveal } from '@/components/motion/motion-primitives';
import { rememberSoilLocation, useAutoLocation } from '@/hooks/use-auto-location';
import { trackAnalyticsEvent } from '@/lib/analytics';
import { useI18n } from '@/context/i18n-provider';
import { homeHeadlines } from '@/locales/home-headlines';
import { getLocalizedHref } from '@/lib/localized-href';

const formSchema = z.object({
  location: z.string().min(2, { message: 'Location is required.' }),
  soilType: z.string().min(1, { message: 'Please select a soil type.' }),
  weatherPatterns: z.string().min(1, { message: 'Please select weather patterns.' }),
});

export type CropRecFormType = z.infer<typeof formSchema>;

/** Where the crop form is kept in the visitor's own browser between visits. */
const FORM_STORAGE_KEY = 'farm-advisor-ai:crop-form';

function useSettledValue<T>(value: T, delayMs: number): T {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);
  return settled;
}

/**
 * The home page: the advisor itself comes first. A short introduction, then
 * the tools in one grid (crop advice, soil report, weather and prices on the
 * left; plant diagnosis on the right), the same arrangement as the sister site.
 */
export default function HomeClient() {
  const [loading, setLoading] = useState(false);
  const { t, language } = useI18n();
  const copy = homeHeadlines[language] ?? homeHeadlines.en;
  const commercialLicenseHref = getLocalizedHref('/commercial-license', language);

  const form = useForm<CropRecFormType>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      location: '',
      soilType: '',
      weatherPatterns: '',
    },
  });

  const { locate, loadingLocation } = useAutoLocation(form);

  const location = form.watch('location');
  // The weather and price cards ask the AI on every change, so they get the
  // location only once typing has paused, not one call per keystroke.
  const settledLocation = useSettledValue(location.trim(), 800);

  // The quick-start strip appears only after a saved form (if any) has been
  // restored, so a returning visitor never sees it flash.
  const [hydrated, setHydrated] = useState(false);

  const initialized = useRef(false);
  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    setHydrated(true);
    try {
      const raw = localStorage.getItem(FORM_STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        const restored = {
          location: typeof saved?.location === 'string' ? saved.location : '',
          soilType: typeof saved?.soilType === 'string' ? saved.soilType : '',
          weatherPatterns: typeof saved?.weatherPatterns === 'string' ? saved.weatherPatterns : '',
        };
        if (restored.location) {
          form.reset(restored);
          // The saved soil type stays until the visitor changes the place.
          if (restored.soilType) rememberSoilLocation(restored.location);
          return;
        }
      }
    } catch {
      // Unreadable storage: carry on as a first visit.
    }
    // First visit: detect the location only when permission was already given, so no prompt appears.
    try {
      navigator.permissions
        ?.query({ name: 'geolocation' })
        .then((status) => {
          if (status.state === 'granted') void locate({ silent: true });
        })
        .catch(() => {});
    } catch {
      // No Permissions API: do nothing.
    }
  }, [form, locate]);

  useEffect(() => {
    const subscription = form.watch((values) => {
      try {
        localStorage.setItem(FORM_STORAGE_KEY, JSON.stringify(values));
      } catch {
        // Storage full or unavailable: ignore.
      }
    });
    return () => subscription.unsubscribe();
  }, [form]);

  const quickStats = [
    { value: '18', label: copy.statLanguages },
    { value: '3', label: copy.statWorkflows },
    { value: '24/7', label: copy.statSupport },
  ];

  return (
    <div id="top" className="relative flex min-h-screen flex-col">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[28rem] overflow-hidden">
        <div className="floating-orb left-[-5rem] top-8 h-64 w-64 bg-accent/30" />
        <div className="floating-orb right-[8%] top-12 h-72 w-72 bg-primary/20 [animation-delay:1.5s]" />
      </div>

      <Header />

      <main className="section-shell flex-1 pb-8 pt-1 md:pb-10">
        {/* Short introduction: what this is, in the size of a page title. */}
        <div className="mb-4 md:mb-5">
          <h1 className="max-w-4xl text-balance text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
            {copy.title}
          </h1>
          <p className="mt-2 max-w-4xl text-sm leading-6 text-foreground/75 md:text-base">
            {copy.description}{' '}
            <span className="text-foreground/70">
              {copy.commercialPrompt}
              <Link
                href={commercialLicenseHref}
                onClick={() => void trackAnalyticsEvent('hero_cta_clicked', { target: 'commercial' })}
                className="font-medium text-primary underline-offset-4 transition-colors hover:text-primary/80 hover:underline"
              >
                {copy.commercialLink}
              </Link>
              .
            </span>
          </p>
          <ul className="mt-3 flex flex-wrap gap-2 text-xs text-foreground/70">
            {quickStats.map((stat) => (
              <li
                key={stat.label}
                className="inline-flex items-center gap-1.5 rounded-full border border-primary/15 bg-primary/10 px-3 py-1"
              >
                <span className="font-semibold text-primary">{stat.value}</span>
                {stat.label}
              </li>
            ))}
          </ul>
        </div>

        {hydrated && !location && (
          <div className="glass-panel mb-4 flex flex-col items-center justify-between gap-3 rounded-2xl px-4 py-3 sm:flex-row md:mb-5">
            <p className="flex items-center gap-2 text-sm font-medium text-foreground/80">
              <MapPin className="h-5 w-5 shrink-0 text-primary" />
              {copy.locationPrompt}
            </p>
            <Button size="sm" className="shrink-0" onClick={() => locate()} disabled={loadingLocation}>
              {loadingLocation ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Locate className="mr-2 h-4 w-4" />
              )}
              {t('useMyLocation')}
            </Button>
          </div>
        )}

        <div className="grid items-start gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          <div className="space-y-4 lg:col-span-2 lg:space-y-5">
            <MotionReveal>
              <div id="recommendations" className="scroll-mt-28">
                <CropRecommendation form={form} loading={loading} setLoading={setLoading} />
              </div>
            </MotionReveal>
            <MotionReveal delay={0.05}>
              <CompleteRecommendation form={form} />
            </MotionReveal>
            <MotionReveal delay={0.1}>
              <div id="insights" className="scroll-mt-28">
                <WeatherReport location={settledLocation} />
              </div>
            </MotionReveal>
            <MotionReveal delay={0.15}>
              <MarketPrices location={settledLocation} />
            </MotionReveal>
          </div>

          <MotionReveal delay={0.05} className="lg:row-span-2">
            <div id="diagnostics" className="scroll-mt-28">
              <PestIdentification />
            </div>
          </MotionReveal>
        </div>

        {/* Why the tools are arranged this way: three short notes in one row. */}
        <div className="glass-panel mt-4 rounded-2xl p-4 md:p-5 lg:mt-5">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-primary/70">{copy.whyTitle}</p>
          <div className="mt-2 grid gap-2 text-sm leading-6 text-foreground/70 md:grid-cols-3 md:gap-5">
            <p>{copy.whyBody1}</p>
            <p>{copy.whyBody2}</p>
            <p>{copy.whyBody3}</p>
          </div>
        </div>
      </main>
    </div>
  );
}
