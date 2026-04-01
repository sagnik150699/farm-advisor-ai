
'use client';

import { Card, CardContent } from '@/components/ui/card';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { Button } from './ui/button';
import { ShoppingCart } from 'lucide-react';
import { useI18n } from '@/context/i18n-provider';
import { trackAnalyticsEvent } from '@/lib/analytics';
import { SafeImage } from './safe-image';
import { MotionHover } from './motion/motion-primitives';

interface Product {
  name: string;
  buyLink: string;
  imageUrl?: string;
  dataAiHint: string;
}

interface ProductSuggestionsProps {
  products: Product[];
}

export function ProductSuggestions({ products }: ProductSuggestionsProps) {
  const { t } = useI18n();
  const placeholderImageUrl = 'https://placehold.co/200x200/EEE/31343C?text=No+Image';

  return (
    <div className="w-full mt-4">
      <h4 className="font-semibold text-md mb-2">{t('whereToBuy')}</h4>
      <Carousel
        opts={{
          align: 'start',
          loop: false,
        }}
        className="w-full"
      >
        <CarouselContent className="-ml-2">
          {products.map((product, index) => (
            <CarouselItem key={index} className="pl-2 basis-1/2 md:basis-1/3">
              <MotionHover className="h-full p-1">
                <Card className="overflow-hidden h-full">
                  <CardContent className="flex flex-col items-center justify-between p-3 h-full">
                    <div className="flex-shrink-0 rounded-2xl border border-primary/10 bg-white/80 p-2">
                      <SafeImage
                        src={product.imageUrl || placeholderImageUrl}
                        alt={product.name}
                        width={100}
                        height={100}
                        data-ai-hint={product.dataAiHint}
                        className="rounded-xl object-cover w-24 h-24"
                        placeholderSrc={placeholderImageUrl}
                      />
                    </div>
                    <div className="flex-grow flex flex-col items-center justify-center mt-3 text-center">
                      <p className="text-xs font-medium leading-tight line-clamp-3">
                        {product.name}
                      </p>
                    </div>
                    <Button
                      asChild
                      size="default"
                      className="mt-3 w-full flex-shrink-0"
                      variant="outline"
                    >
                      <a
                        href={product.buyLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => {
                          void trackAnalyticsEvent('product_link_clicked', {
                            product_index: index + 1,
                          });
                        }}
                      >
                        <ShoppingCart className="w-4 h-4 mr-1" />
                        {t('buyNow')}
                      </a>
                    </Button>
                  </CardContent>
                </Card>
              </MotionHover>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    </div>
  );
}
