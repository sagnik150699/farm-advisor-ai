'use client';

import { useEffect, useState } from 'react';
import { Leaf, Languages, LineChart, ScanSearch, Sprout } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useI18n } from "@/context/i18n-provider";
import { languages } from "@/lib/i18n";
import { trackAnalyticsEvent } from '@/lib/analytics';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '#recommendations', label: 'Recommendations', icon: Sprout },
  { href: '#diagnostics', label: 'Diagnostics', icon: ScanSearch },
  { href: '#insights', label: 'Insights', icon: LineChart },
];

export function Header() {
  const { t, setLanguage, language } = useI18n();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 16);

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLanguageChange = (nextLanguage: typeof language) => {
    setLanguage(nextLanguage);

    if (nextLanguage !== language) {
      void trackAnalyticsEvent('language_changed', {
        language: nextLanguage,
      });
    }
  };

  return (
    <header className="sticky top-0 z-50 px-3 py-2 sm:px-4 sm:py-3">
      <div
        className={cn(
          "section-shell rounded-[1.75rem] border px-4 py-3 transition-all duration-300 md:px-5",
          isScrolled
            ? "border-white/70 bg-white/88 shadow-[0_18px_45px_-24px_rgba(76,70,30,0.45)] backdrop-blur-2xl"
            : "border-white/45 bg-white/60 shadow-[0_12px_36px_-28px_rgba(76,70,30,0.28)] backdrop-blur-xl"
        )}
      >
        <div className="flex items-center justify-between gap-3">
          <a href="#top" className="flex min-w-0 items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[0_14px_28px_-16px_rgba(50,112,71,0.7)]">
              <Leaf className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[0.65rem] font-semibold uppercase tracking-[0.32em] text-primary/70">
                AI Farm Studio
              </p>
              <p className="truncate text-lg font-semibold font-headline text-foreground">
                {t('title')}
              </p>
            </div>
          </a>

          <nav className="hidden items-center gap-2 lg:flex">
            {navItems.map(({ href, label, icon: Icon }) => (
              <a
                key={href}
                href={href}
                className="inline-flex items-center gap-2 rounded-full border border-transparent px-4 py-2 text-sm font-medium text-foreground/75 transition-colors hover:border-primary/15 hover:bg-primary/10 hover:text-primary"
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <div className="hidden rounded-full border border-primary/15 bg-primary/10 px-3 py-2 text-xs font-medium text-primary sm:block">
              18 Languages
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon" className="bg-white/80">
                  <Languages className="w-5 h-5" />
                  <span className="sr-only">{t('changeLanguage')}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="max-h-[60vh] overflow-auto rounded-3xl">
                {languages.map((lang) => (
                  <DropdownMenuItem
                    key={lang.value}
                    onSelect={() => handleLanguageChange(lang.value)}
                    className={lang.value === language ? "bg-accent" : ""}
                  >
                    {t(lang.labelKey)}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <nav className="mt-3 flex gap-2 overflow-x-auto pb-1 lg:hidden [&::-webkit-scrollbar]:hidden">
          {navItems.map(({ href, label, icon: Icon }) => (
            <a
              key={href}
              href={href}
              className="inline-flex shrink-0 items-center gap-2 rounded-full border border-primary/10 bg-primary/[0.07] px-3 py-2 text-sm font-medium text-foreground/75 transition-colors hover:border-primary/20 hover:bg-primary/10 hover:text-primary"
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
