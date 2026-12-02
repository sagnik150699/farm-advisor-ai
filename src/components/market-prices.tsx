
'use client';

import { useState, useEffect, useCallback } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TrendingUp, Loader2 } from "lucide-react";
import { useI18n } from "@/context/i18n-provider";
import { trackAnalyticsEvent } from '@/lib/analytics';
import { handleGetMarketPrices } from '@/lib/client-actions';
import type { GetMarketPricesOutput } from '@/ai/flows/get-market-prices';
import { useToast } from '@/hooks/use-toast';

const MotionTableRow = motion(TableRow);

interface MarketPricesProps {
  location: string;
}

export function MarketPrices({ location }: MarketPricesProps) {
  const { t, language } = useI18n();
  const { toast } = useToast();
  const reduceMotion = useReducedMotion();
  const [loading, setLoading] = useState(false);
  const [marketData, setMarketData] = useState<GetMarketPricesOutput['prices'] | null>(null);

  const fetchMarketPrices = useCallback(async (currentLocation: string) => {
    if (!currentLocation) return;
    setLoading(true);
    setMarketData(null);
    void trackAnalyticsEvent('market_prices_requested', {
      source: 'location_change',
    });

    try {
      const response = await handleGetMarketPrices({ location: currentLocation, language });
      if (response.success && response.data) {
        setMarketData(response.data.prices);
        void trackAnalyticsEvent('market_prices_loaded', {
          result_count: response.data.prices.length,
          source: 'location_change',
        });
      } else {
        console.error("Failed to get market prices:", response.error);
        void trackAnalyticsEvent('market_prices_failed', {
          source: 'location_change',
        });
        toast({
          variant: 'destructive',
          title: t('error.title'),
          description: response.error,
        });
      }
    } catch (error) {
      console.error("An unexpected error occurred while fetching market prices:", error);
      void trackAnalyticsEvent('market_prices_failed', {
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
      fetchMarketPrices(location);
    }
  }, [location, fetchMarketPrices]);


  return (
    <Card className="overflow-hidden">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="w-6 h-6" />
          {t('marketPrices.title')}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <AnimatePresence mode="wait" initial={false}>
          {loading ? (
            <motion.div
              key="market-loading"
              className="flex h-40 items-center justify-center"
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
              animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              <Loader2 className="w-8 h-8 animate-spin" />
            </motion.div>
          ) : marketData && marketData.length > 0 ? (
            <motion.div
              key="market-table"
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 18 }}
              animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t('marketPrices.crop')}</TableHead>
                      <TableHead>{t('marketPrices.market')}</TableHead>
                      <TableHead className="text-right">{t('marketPrices.price')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {marketData.map((item, index) => (
                      <MotionTableRow
                        key={`${item.crop}-${item.market}-${index}`}
                        initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                        animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                        transition={{ delay: reduceMotion ? 0 : index * 0.04 }}
                      >
                        <TableCell className="font-medium">{item.crop}</TableCell>
                        <TableCell>{item.market}</TableCell>
                        <TableCell className="text-right">{item.price}</TableCell>
                      </MotionTableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </motion.div>
          ) : (
            <motion.p
              key="market-empty"
              className="text-center text-muted-foreground"
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
              animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              {t('marketPrices.noData')}
            </motion.p>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}
