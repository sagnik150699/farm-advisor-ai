'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowRight, CloudSun, Languages, ScanSearch, Sparkles, Sprout, Upload } from 'lucide-react';
import { Header } from "@/components/header";
import { CropRecommendation } from "@/components/crop-recommendation";
import { PestIdentification } from "@/components/pest-identification";
import { WeatherReport } from "@/components/weather-report";
import { MarketPrices } from "@/components/market-prices";
import { CompleteRecommendation } from '@/components/complete-recommendation';
import { Button } from '@/components/ui/button';
import {
  MotionHover,
  MotionItem,
  MotionReveal,
  MotionStagger,
  MotionScale,
  MotionSlide,
  MotionCounter,
  MotionFloat,
  MotionTilt,
  MotionTextReveal,
  MotionShimmer,
  MotionRipple,
} from '@/components/motion/motion-primitives';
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

export default function HomeClient() {
  const [loading, setLoading] = useState(false);
  const { language } = useI18n();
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

  const location = form.watch('location');
  const locationStatus = location.trim() || 'Set your location to unlock local weather and market intelligence.';

  const heroHighlights = [
    {
      icon: Sprout,
      title: copy.highlightCropStrategy,
      description: 'Blend location, soil, and weather inputs into a sharper planting plan.',
    },
    {
      icon: ScanSearch,
      title: copy.highlightPlantDiagnosis,
      description: 'Turn field photos into pest and disease guidance with remedy follow-up.',
    },
    {
      icon: CloudSun,
      title: copy.highlightFieldSignals,
      description: 'Watch weather and market context update around your location.',
    },
  ];

  const quickStats = [
    { value: '18', label: 'languages ready', motionClass: 'animate-float-slow' },
    { value: '3', label: 'AI workflows unified', motionClass: 'animate-float-delayed' },
    { value: '24/7', label: 'decision support', motionClass: 'animate-float-slower' },
  ];

  const liveSignalCards = heroHighlights.map(({ title }, index) => ({
    title,
    width: `${72 + index * 10}%`,
    delay: `${index * 0.4}s`,
  }));

  const handleHeroClick = (target: 'recommendations' | 'diagnostics' | 'commercial') => {
    void trackAnalyticsEvent('hero_cta_clicked', { target });
  };

  return (
    <div id="top" className="relative flex min-h-screen flex-col">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[44rem] overflow-hidden">
        <div className="floating-orb left-[-5rem] top-8 h-64 w-64 bg-accent/30" />
        <div className="floating-orb right-[8%] top-12 h-72 w-72 bg-primary/20 [animation-delay:1.5s]" />
        <div className="floating-orb bottom-12 left-[22%] h-52 w-52 bg-emerald-300/20 [animation-delay:3s]" />
        <div className="field-lines absolute inset-x-0 bottom-0 h-56 opacity-80" />

        {/* sparkle accents */}
        <span className="sparkle" style={{ top: '15%', left: '12%' }} />
        <span className="sparkle" style={{ top: '28%', right: '18%' }} />
        <span className="sparkle" style={{ top: '42%', left: '45%' }} />
        <span className="sparkle" style={{ top: '60%', right: '30%' }} />
      </div>

      <Header />

      <main className="flex-1 pb-14 md:pb-20">
        {/* ━━━ Hero Section ━━━ */}
        <section className="section-shell pt-2 pb-10 md:pb-16 md:pt-6">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.02fr)_minmax(320px,0.98fr)] lg:items-center xl:gap-10">
            <MotionReveal className="space-y-5 md:space-y-6">
              <MotionScale delay={0.1}>
                <div className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/10 px-4 py-2 text-sm font-medium text-primary shimmer-wrapper">
                  <Sparkles className="h-4 w-4" />
                  {copy.badge}
                </div>
              </MotionScale>

              <div className="space-y-4 md:space-y-5">
                <h1 className="max-w-3xl text-balance text-4xl font-semibold leading-[0.94] tracking-[-0.05em] text-foreground sm:text-5xl lg:text-6xl xl:text-7xl">
                  <MotionTextReveal text={copy.title} staggerDelay={0.05} />
                </h1>
                <MotionReveal delay={0.3}>
                  <p className="max-w-2xl text-base leading-7 text-foreground/75 sm:text-lg sm:leading-8 lg:text-xl">
                    {copy.description}
                  </p>
                </MotionReveal>
              </div>

              <MotionReveal delay={0.45}>
                <div className="space-y-3">
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <MotionRipple className="rounded-lg">
                      <Button asChild size="lg" className="pulse-ring animate-pulse-glow w-full sm:w-auto">
                        <a href="#recommendations" onClick={() => handleHeroClick('recommendations')}>
                          {copy.ctaRecommendations}
                          <ArrowRight className="h-4 w-4" />
                        </a>
                      </Button>
                    </MotionRipple>
                    <MotionRipple className="rounded-lg">
                      <Button asChild size="lg" variant="outline" className="w-full bg-white/75 sm:w-auto">
                        <a href="#diagnostics" onClick={() => handleHeroClick('diagnostics')}>
                          {copy.ctaDiagnosePlant}
                          <ScanSearch className="h-4 w-4" />
                        </a>
                      </Button>
                    </MotionRipple>
                  </div>
                  <p className="text-sm leading-6 text-foreground/72">
                    Organizations evaluating a private deployment or white-label rollout can{' '}
                    <Link
                      href={commercialLicenseHref}
                      onClick={() => handleHeroClick('commercial')}
                      className="font-medium text-primary transition-colors hover:text-primary/80 hover:underline underline-offset-4"
                    >
                      review commercial licensing
                    </Link>
                    .
                  </p>
                </div>
              </MotionReveal>

              <MotionStagger className="grid grid-cols-3 gap-2 sm:gap-3" delayChildren={0.55}>
                {quickStats.map((stat) => (
                  <MotionItem key={stat.label}>
                    <MotionFloat amplitude={6} duration={8}>
                      <div className={`glass-panel metric-card card-hover-glow rounded-[1.35rem] px-3 py-3 text-center sm:px-5 sm:py-4`}>
                        <p className="text-2xl font-semibold font-headline text-primary sm:text-3xl">
                          <MotionCounter value={stat.value} />
                        </p>
                        <p className="mt-1 text-[11px] leading-4 text-foreground/65 sm:text-sm sm:leading-5">{stat.label}</p>
                      </div>
                    </MotionFloat>
                  </MotionItem>
                ))}
              </MotionStagger>
            </MotionReveal>

            <MotionStagger className="relative" delayChildren={0.18}>
              <MotionItem>
                <MotionTilt maxTilt={4}>
                  <div className="glass-panel hero-console relative overflow-hidden rounded-[1.75rem] p-5 md:rounded-[2rem] md:p-7">
                    <div className="hero-grid absolute inset-0 opacity-70" />
                    <div className="hero-sheen absolute inset-y-0 left-[-35%] w-[45%]" />
                    <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-r from-accent/25 via-white/20 to-primary/15" />
                    <div className="relative space-y-4 md:space-y-6">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-[0.32em] text-primary/70">
                            {copy.panelKicker}
                          </p>
                          <h2 className="mt-2 text-2xl font-semibold text-foreground">
                            {copy.panelTitle}
                          </h2>
                        </div>
                        <div className="inline-flex items-center gap-2 self-start rounded-full border border-primary/15 bg-primary/10 px-3 py-2 text-xs font-medium text-primary">
                          <span className="status-dot" />
                          {loading ? 'Working...' : 'Ready'}
                        </div>
                      </div>

                      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_220px]">
                        <MotionShimmer>
                          <div className="rounded-[1.5rem] border border-white/70 bg-white/80 p-4 shadow-[0_18px_40px_-30px_rgba(72,68,30,0.38)]">
                            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-primary/60">
                              Active location context
                            </p>
                            <p className="mt-3 text-base font-medium leading-7 text-foreground/85 md:text-lg">
                              {locationStatus}
                            </p>
                          </div>
                        </MotionShimmer>

                        <div className="rounded-[1.5rem] border border-primary/10 bg-primary/[0.07] p-4">
                          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-primary/65">
                            Live signals
                          </p>
                          <div className="mt-3 space-y-3">
                            {liveSignalCards.map((signal, index) => (
                              <div key={signal.title} className="space-y-1.5">
                                <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-foreground/55">
                                  <span className="truncate">{signal.title}</span>
                                  <span>0{index + 1}</span>
                                </div>
                                <div className="signal-track">
                                  <span
                                    className="signal-bar"
                                    style={{ width: signal.width, animationDelay: signal.delay }}
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="grid gap-3">
                        {heroHighlights.map(({ icon: Icon, title, description }, index) => (
                          <MotionItem key={title}>
                            <MotionHover>
                              <div className="card-hover-glow rounded-[1.5rem] border border-white/65 bg-white/72 p-4 shadow-[0_18px_40px_-34px_rgba(72,68,30,0.42)]">
                                <div className="flex items-start gap-4">
                                  <div className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/12 text-primary">
                                    <Icon className="h-5 w-5" />
                                  </div>
                                  <div>
                                    <div className="flex items-center gap-2">
                                      <p className="font-semibold text-foreground">{title}</p>
                                      <span className="rounded-full bg-accent/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-accent-foreground">
                                        0{index + 1}
                                      </span>
                                    </div>
                                    <p className="mt-1 text-sm leading-6 text-foreground/65">
                                      {description}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </MotionHover>
                          </MotionItem>
                        ))}
                      </div>

                      <div className="flex flex-wrap gap-2 text-sm text-foreground/70">
                        <div className="rounded-full border border-primary/15 bg-primary/10 px-3 py-2">
                          <Languages className="mr-2 inline h-4 w-4 text-primary" />
                          Multilingual support
                        </div>
                        <div className="rounded-full border border-accent/20 bg-white/70 px-3 py-2">
                          <Upload className="mr-2 inline h-4 w-4 text-accent-foreground" />
                          Soil reports + images
                        </div>
                      </div>
                    </div>
                  </div>
                </MotionTilt>
              </MotionItem>
            </MotionStagger>
          </div>
        </section>

        {/* ━━━ Divider ━━━ */}
        <div className="section-shell"><div className="section-divider" /></div>

        {/* ━━━ Recommendations Section ━━━ */}
        <section id="recommendations" className="section-shell py-6 md:py-8">
          <MotionReveal className="section-intro">
            <span className="section-kicker">{copy.recommendationsKicker}</span>
            <h2 className="max-w-3xl text-4xl font-semibold text-foreground sm:text-5xl">
              <MotionTextReveal text={copy.recommendationsTitle} staggerDelay={0.04} />
            </h2>
            <p className="max-w-2xl text-base leading-7 text-foreground/70 sm:text-lg">
              {copy.recommendationsDescription}
            </p>
          </MotionReveal>

          <div className="grid gap-5 xl:grid-cols-[minmax(0,1.18fr)_minmax(0,0.82fr)] xl:gap-6">
            <MotionSlide direction="left">
              <CropRecommendation
                form={form}
                loading={loading}
                setLoading={setLoading}
              />
            </MotionSlide>

            <MotionStagger className="space-y-5" delayChildren={0.05}>
              <MotionItem>
                <CompleteRecommendation form={form} />
              </MotionItem>
              <MotionItem>
                <div className="glass-panel card-hover-glow rounded-[1.75rem] p-6 md:p-7">
                  <p className="text-xs font-semibold uppercase tracking-[0.32em] text-primary/70">
                    {copy.whyTitle}
                  </p>
                  <div className="mt-4 space-y-4 text-sm leading-7 text-foreground/70">
                    <p>
                      Use crop planning when you need a fast strategic read on what fits your region.
                    </p>
                    <p>
                      Add the soil report workflow when you want the recommendation to react to richer, document-backed field context.
                    </p>
                    <p>
                      Weather and pricing panels below stay synced to the same location so every recommendation feels grounded.
                    </p>
                  </div>
                </div>
              </MotionItem>
            </MotionStagger>
          </div>
        </section>

        {/* ━━━ Divider ━━━ */}
        <div className="section-shell"><div className="section-divider" /></div>

        {/* ━━━ Diagnostics Section ━━━ */}
        <section id="diagnostics" className="section-shell py-6 md:py-10">
          <MotionReveal className="section-intro">
            <span className="section-kicker">{copy.diagnosticsKicker}</span>
            <h2 className="max-w-3xl text-4xl font-semibold text-foreground sm:text-5xl">
              <MotionTextReveal text={copy.diagnosticsTitle} staggerDelay={0.04} />
            </h2>
            <p className="max-w-2xl text-base leading-7 text-foreground/70 sm:text-lg">
              {copy.diagnosticsDescription}
            </p>
          </MotionReveal>

          <MotionScale>
            <PestIdentification />
          </MotionScale>
        </section>

        {/* ━━━ Divider ━━━ */}
        <div className="section-shell"><div className="section-divider" /></div>

        {/* ━━━ Insights Section ━━━ */}
        <section id="insights" className="section-shell py-6 md:py-10">
          <MotionReveal className="section-intro">
            <span className="section-kicker">{copy.insightsKicker}</span>
            <h2 className="max-w-3xl text-4xl font-semibold text-foreground sm:text-5xl">
              <MotionTextReveal text={copy.insightsTitle} staggerDelay={0.04} />
            </h2>
            <p className="max-w-2xl text-base leading-7 text-foreground/70 sm:text-lg">
              {copy.insightsDescription}
            </p>
          </MotionReveal>

          <MotionStagger className="grid gap-6 md:grid-cols-2" delayChildren={0.08}>
            <MotionItem>
              <MotionSlide direction="left" delay={0.1}>
                <WeatherReport location={location} />
              </MotionSlide>
            </MotionItem>
            <MotionItem>
              <MotionSlide direction="right" delay={0.1}>
                <MarketPrices location={location} />
              </MotionSlide>
            </MotionItem>
          </MotionStagger>
        </section>
      </main>

    </div>
  );
}
