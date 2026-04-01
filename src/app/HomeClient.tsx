'use client';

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
import { MotionHover, MotionItem, MotionReveal, MotionStagger } from '@/components/motion/motion-primitives';
import { trackAnalyticsEvent } from '@/lib/analytics';

const formSchema = z.object({
  location: z.string().min(2, { message: 'Location is required.' }),
  soilType: z.string().min(1, { message: 'Please select a soil type.' }),
  weatherPatterns: z.string().min(1, { message: 'Please select weather patterns.' }),
});

export type CropRecFormType = z.infer<typeof formSchema>;

export default function HomeClient() {
  const [loading, setLoading] = useState(false);

  const form = useForm<CropRecFormType>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      location: '',
      soilType: '',
      weatherPatterns: '',
    },
  });

  const location = form.watch('location');
  const locationStatus = location.trim() || 'Set your location once to unlock localized weather and market intelligence.';

  const heroHighlights = [
    {
      icon: Sprout,
      title: 'Crop strategy',
      description: 'Blend location, soil, and weather inputs into a sharper planting plan.',
    },
    {
      icon: ScanSearch,
      title: 'Plant diagnosis',
      description: 'Turn field photos into pest and disease guidance with remedy follow-up.',
    },
    {
      icon: CloudSun,
      title: 'Field signals',
      description: 'Watch weather and market context update around your location.',
    },
  ];

  const quickStats = [
    { value: '18', label: 'languages ready' },
    { value: '3', label: 'AI workflows unified' },
    { value: '24/7', label: 'decision support' },
  ];

  const handleHeroClick = (target: 'recommendations' | 'diagnostics') => {
    void trackAnalyticsEvent('hero_cta_clicked', { target });
  };

  return (
    <div id="top" className="relative flex min-h-screen flex-col">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[44rem] overflow-hidden">
        <div className="floating-orb left-[-5rem] top-8 h-64 w-64 bg-accent/30" />
        <div className="floating-orb right-[8%] top-12 h-72 w-72 bg-primary/20 [animation-delay:1.5s]" />
        <div className="floating-orb bottom-12 left-[22%] h-52 w-52 bg-emerald-300/20 [animation-delay:3s]" />
        <div className="field-lines absolute inset-x-0 bottom-0 h-56 opacity-80" />
      </div>

      <Header />

      <main className="flex-1 pb-20">
        <section className="section-shell pt-6 pb-16 md:pb-24 md:pt-10">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1.08fr)_minmax(320px,0.92fr)] lg:items-center">
            <MotionReveal className="space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
                <Sparkles className="h-4 w-4" />
                Agritech motion system
              </div>

              <div className="space-y-5">
                <h1 className="max-w-3xl text-balance text-5xl font-semibold leading-[0.94] tracking-[-0.05em] text-foreground sm:text-6xl lg:text-7xl">
                  One animated AI command center for smarter farming decisions.
                </h1>
                <p className="max-w-2xl text-lg leading-8 text-foreground/75 sm:text-xl">
                  Plan crops, inspect plant issues, and react to local field signals from a single agronomy workspace built to feel alive.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <Button asChild size="lg" className="animate-pulse-glow">
                  <a href="#recommendations" onClick={() => handleHeroClick('recommendations')}>
                    Explore recommendations
                    <ArrowRight className="h-4 w-4" />
                  </a>
                </Button>
                <Button asChild size="lg" variant="outline" className="bg-white/75">
                  <a href="#diagnostics" onClick={() => handleHeroClick('diagnostics')}>
                    Diagnose a plant
                    <ScanSearch className="h-4 w-4" />
                  </a>
                </Button>
              </div>

              <MotionStagger className="grid gap-3 sm:grid-cols-3" delayChildren={0.15}>
                {quickStats.map((stat) => (
                  <MotionItem key={stat.label}>
                    <div className="glass-panel rounded-[1.5rem] px-5 py-4">
                      <p className="text-3xl font-semibold font-headline text-primary">{stat.value}</p>
                      <p className="mt-1 text-sm text-foreground/65">{stat.label}</p>
                    </div>
                  </MotionItem>
                ))}
              </MotionStagger>
            </MotionReveal>

            <MotionStagger className="relative" delayChildren={0.18}>
              <MotionItem>
                <div className="glass-panel relative overflow-hidden rounded-[2rem] p-6 md:p-7">
                  <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-r from-accent/25 via-white/20 to-primary/15" />
                  <div className="relative space-y-6">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.32em] text-primary/70">
                          Live cockpit
                        </p>
                        <h2 className="mt-2 text-2xl font-semibold text-foreground">
                          Farm intelligence, choreographed
                        </h2>
                      </div>
                      <div className="rounded-full border border-primary/15 bg-primary/10 px-3 py-2 text-xs font-medium text-primary">
                        {loading ? 'Working...' : 'Ready'}
                      </div>
                    </div>

                    <div className="rounded-[1.5rem] border border-white/70 bg-white/80 p-4 shadow-[0_18px_40px_-30px_rgba(72,68,30,0.38)]">
                      <p className="text-xs font-semibold uppercase tracking-[0.28em] text-primary/60">
                        Active location context
                      </p>
                      <p className="mt-3 text-lg font-medium text-foreground/85">
                        {locationStatus}
                      </p>
                    </div>

                    <div className="grid gap-4">
                      {heroHighlights.map(({ icon: Icon, title, description }, index) => (
                        <MotionItem key={title}>
                          <MotionHover>
                            <div className="rounded-[1.5rem] border border-white/65 bg-white/72 p-4 shadow-[0_18px_40px_-34px_rgba(72,68,30,0.42)]">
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

                    <div className="flex flex-wrap gap-3 text-sm text-foreground/70">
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
              </MotionItem>
            </MotionStagger>
          </div>
        </section>

        <section id="recommendations" className="section-shell py-8 md:py-10">
          <MotionReveal className="section-intro">
            <span className="section-kicker">Recommendations</span>
            <h2 className="max-w-3xl text-4xl font-semibold text-foreground sm:text-5xl">
              Shape the season with location-aware crop and soil guidance.
            </h2>
            <p className="max-w-2xl text-base leading-7 text-foreground/70 sm:text-lg">
              Start with the local field picture, then deepen it with soil reports for a more complete recommendation set.
            </p>
          </MotionReveal>

          <div className="grid gap-6 xl:grid-cols-[minmax(0,1.18fr)_minmax(0,0.82fr)]">
            <MotionReveal>
              <CropRecommendation
                form={form}
                loading={loading}
                setLoading={setLoading}
              />
            </MotionReveal>

            <MotionStagger className="space-y-6" delayChildren={0.05}>
              <MotionItem>
                <CompleteRecommendation form={form} />
              </MotionItem>
              <MotionItem>
                <div className="glass-panel rounded-[1.75rem] p-6 md:p-7">
                  <p className="text-xs font-semibold uppercase tracking-[0.32em] text-primary/70">
                    Why this flow works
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

        <section id="diagnostics" className="section-shell py-8 md:py-12">
          <MotionReveal className="section-intro">
            <span className="section-kicker">Diagnostics</span>
            <h2 className="max-w-3xl text-4xl font-semibold text-foreground sm:text-5xl">
              Turn a plant image into an interactive diagnosis and remedy workspace.
            </h2>
            <p className="max-w-2xl text-base leading-7 text-foreground/70 sm:text-lg">
              Upload, crop, diagnose, then keep asking follow-up questions while organic and inorganic options stay within reach.
            </p>
          </MotionReveal>

          <MotionReveal>
            <PestIdentification />
          </MotionReveal>
        </section>

        <section id="insights" className="section-shell py-8 md:py-12">
          <MotionReveal className="section-intro">
            <span className="section-kicker">Insights</span>
            <h2 className="max-w-3xl text-4xl font-semibold text-foreground sm:text-5xl">
              Read the environment around your farm before you commit.
            </h2>
            <p className="max-w-2xl text-base leading-7 text-foreground/70 sm:text-lg">
              As soon as a location is set, the dashboard pulls weather and market context into the same experience.
            </p>
          </MotionReveal>

          <MotionStagger className="grid gap-6 md:grid-cols-2" delayChildren={0.08}>
            <MotionItem>
              <WeatherReport location={location} />
            </MotionItem>
            <MotionItem>
              <MarketPrices location={location} />
            </MotionItem>
          </MotionStagger>
        </section>
      </main>
    </div>
  );
}
