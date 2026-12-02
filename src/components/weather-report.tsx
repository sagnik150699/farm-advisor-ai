
'use client';

import { useState, useEffect, useCallback } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Thermometer, Droplets, Wind, CloudSun, Loader2 } from "lucide-react";
import { useI18n } from "@/context/i18n-provider";
import { useToast } from '@/hooks/use-toast';
import { trackAnalyticsEvent } from '@/lib/analytics';
import { handleGetWeatherReport } from '@/lib/client-actions';
import type { GetWeatherReportOutput } from '@/ai/flows/get-weather-report';

interface WeatherReportProps {
  location: string;
}

export function WeatherReport({ location }: WeatherReportProps) {
  const { t, language } = useI18n();
  const { toast } = useToast();
  const reduceMotion = useReducedMotion();
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<GetWeatherReportOutput | null>(null);

  const fetchWeatherReport = useCallback(async (currentLocation: string) => {
    if (!currentLocation) {
        setReport(null);
        return;
    };
    setLoading(true);
    setReport(null);
    void trackAnalyticsEvent('weather_report_requested', {
      source: 'location_change',
    });

    try {
      const response = await handleGetWeatherReport({ location: currentLocation, language });
      if (response.success && response.data) {
        setReport(response.data);
        void trackAnalyticsEvent('weather_report_loaded', {
          source: 'location_change',
        });
      } else {
        console.error("Failed to get weather report:", response.error);
        setReport(null);
        void trackAnalyticsEvent('weather_report_failed', {
          source: 'location_change',
        });
        toast({
          variant: 'destructive',
          title: t('error.title'),
          description: response.error,
        });
      }
    } catch (error) {
      console.error("An unexpected error occurred while fetching weather:", error);
      setReport(null);
      void trackAnalyticsEvent('weather_report_failed', {
        source: 'location_change',
      });
      toast({
        variant: 'destructive',
        title: t('error.title'),
        description: t('error.description'),
      });
    } finally {
        setLoading(false);
    }
  }, [t, toast, language]);

  useEffect(() => {
    if (location) {
      fetchWeatherReport(location);
    } else {
      setReport(null);
    }
  }, [location, fetchWeatherReport]);

  return (
    <Card className="overflow-hidden">
      <CardHeader>
        <CardTitle className='flex items-center gap-2'>
            <CloudSun className="w-6 h-6" />
            {t('weatherReport.title')}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <AnimatePresence mode="wait" initial={false}>
          {loading ? (
            <motion.div
              key="weather-loading"
              className="flex h-40 items-center justify-center"
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
              animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              <Loader2 className="w-8 h-8 animate-spin" />
            </motion.div>
          ) : !report ? (
            <motion.p
              key="weather-empty"
              className="text-sm text-center text-muted-foreground"
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
              animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              {t('weatherReport.noData')}
            </motion.p>
          ) : (
            <motion.div
              key="weather-report"
              className="space-y-4"
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 20 }}
              animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
                <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                    {[
                      {
                        icon: Thermometer,
                        label: t('weatherReport.temperature'),
                        value: report.temperature,
                        iconClassName: 'text-destructive',
                      },
                      {
                        icon: Droplets,
                        label: t('weatherReport.humidity'),
                        value: report.humidity,
                        iconClassName: 'text-blue-500',
                      },
                      {
                        icon: Wind,
                        label: t('weatherReport.wind'),
                        value: report.wind,
                        iconClassName: 'text-slate-500',
                      },
                    ].map((item, index) => (
                      <motion.div
                        key={item.label}
                        className="flex items-center gap-3 rounded-[1.25rem] border border-primary/10 bg-white/65 p-4"
                        initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
                        animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                        transition={{ delay: reduceMotion ? 0 : index * 0.06 }}
                      >
                        <item.icon className={`w-5 h-5 ${item.iconClassName}`} />
                        <div>
                          <p className="text-muted-foreground">{item.label}</p>
                          <p className="font-semibold">{item.value}</p>
                        </div>
                      </motion.div>
                    ))}
                </div>
                <motion.div
                  className="rounded-[1.25rem] border border-primary/10 bg-white/65 p-4"
                  initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
                  animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                  transition={{ delay: reduceMotion ? 0 : 0.18 }}
                >
                    <h4 className="font-semibold mb-1">{t('weatherReport.forecast')}</h4>
                    <p className="text-sm text-muted-foreground">{report.forecast}</p>
                </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}
