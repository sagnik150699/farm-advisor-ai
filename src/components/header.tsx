'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Building2, Leaf, Languages, LineChart, ScanSearch, Sprout } from "lucide-react";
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
import { getLocalizedHref } from '@/lib/localized-href';

import { homeHeadlines } from '@/locales/home-headlines';

const headerVariants = {
  hidden: { opacity: 0, y: -20 },
  visible: { opacity: 1, y: 0 },
};

const navItemVariants = {
  hidden: { opacity: 0, y: -10 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: 0.3 + i * 0.1, duration: 0.4, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

export function Header() {
  const { t, language } = useI18n();
  const [isScrolled, setIsScrolled] = useState(false);
  const reduceMotion = useReducedMotion();
  const copy = homeHeadlines[language] ?? homeHeadlines.en;

  const navItems = [
    { href: '#recommendations', label: copy.recommendationsKicker, icon: Sprout },
    { href: '#diagnostics', label: copy.diagnosticsKicker, icon: ScanSearch },
    { href: '#insights', label: copy.insightsKicker, icon: LineChart },
    { href: '/commercial-license', label: copy.navOrganizations, icon: Building2 },
  ];

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 16);

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLanguageClick = (nextLanguage: typeof language) => {
    if (nextLanguage !== language) {
      void trackAnalyticsEvent('language_changed', {
        language: nextLanguage,
      });
    }
  };

  return (
    <motion.header
      className="sticky top-0 z-50 isolate px-3 py-2 sm:px-4 sm:py-3"
      initial={reduceMotion ? undefined : "hidden"}
      animate="visible"
      variants={reduceMotion ? undefined : headerVariants}
      transition={reduceMotion ? undefined : { duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 -z-10 transition-opacity duration-300",
          isScrolled
            ? "bg-[linear-gradient(180deg,rgba(255,250,240,0.98),rgba(255,250,240,0.92)_70%,rgba(255,250,240,0))]"
            : "bg-[linear-gradient(180deg,rgba(255,250,240,0.94),rgba(255,250,240,0.82)_70%,rgba(255,250,240,0))]"
        )}
      />
      <div
        className={cn(
          "section-shell relative rounded-[1.75rem] border px-4 py-3 transition-all duration-300 md:px-5",
          isScrolled
            ? "border-white/80 bg-[linear-gradient(180deg,rgba(255,252,246,0.98),rgba(248,243,228,0.94))] shadow-[0_18px_45px_-24px_rgba(76,70,30,0.45)] backdrop-blur-2xl"
            : "border-white/70 bg-[linear-gradient(180deg,rgba(255,252,246,0.95),rgba(248,243,228,0.9))] shadow-[0_12px_36px_-28px_rgba(76,70,30,0.28)] backdrop-blur-2xl"
        )}
      >
        <div className="flex items-center justify-between gap-3">
          <a href="#top" className="group flex min-w-0 items-center gap-3">
            <motion.div
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[0_14px_28px_-16px_rgba(50,112,71,0.7)]"
              whileHover={reduceMotion ? undefined : { scale: 1.1, rotate: 12 }}
              whileTap={reduceMotion ? undefined : { scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 300, damping: 18 }}
            >
              <Leaf className="h-5 w-5" />
            </motion.div>
            <div className="min-w-0">
              <p className="text-[0.65rem] font-semibold uppercase tracking-[0.32em] text-primary/70">
                AI Farm Studio
              </p>
              <p className="truncate text-lg font-semibold font-headline text-foreground transition-colors group-hover:text-primary">
                {t('title')}
              </p>
            </div>
          </a>

          <nav className="hidden items-center gap-2 lg:flex">
            {navItems.map(({ href, label, icon: Icon }, index) => (
              <motion.a
                key={href}
                href={getLocalizedHref(href, language)}
                className="nav-link-anim icon-bounce inline-flex items-center gap-2 rounded-full border border-transparent px-4 py-2 text-sm font-medium text-foreground/75 transition-colors hover:border-primary/15 hover:bg-primary/10 hover:text-primary"
                custom={index}
                initial={reduceMotion ? undefined : "hidden"}
                animate="visible"
                variants={reduceMotion ? undefined : navItemVariants}
              >
                <Icon className="h-4 w-4 transition-transform" />
                <span>{label}</span>
              </motion.a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <motion.div
              className="hidden rounded-full border border-primary/15 bg-primary/10 px-3 py-2 text-xs font-medium text-primary sm:block"
              initial={reduceMotion ? undefined : { opacity: 0, scale: 0.85 }}
              animate={reduceMotion ? undefined : { opacity: 1, scale: 1 }}
              transition={reduceMotion ? undefined : { delay: 0.5, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              {copy.languagesBadge}
            </motion.div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon" className="bg-white/80 icon-bounce">
                  <Languages className="w-5 h-5 transition-transform" />
                  <span className="sr-only">{t('changeLanguage')}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="max-h-[60vh] overflow-auto rounded-3xl">
                {languages.map((lang) => (
                  <DropdownMenuItem
                    key={lang.value}
                    asChild
                    className={cn(
                      "transition-colors",
                      lang.value === language ? "bg-accent" : ""
                    )}
                  >
                    <Link
                      href={getLocalizedHref('/', lang.value)}
                      hrefLang={lang.value}
                      onClick={() => handleLanguageClick(lang.value)}
                    >
                      {t(lang.labelKey)}
                    </Link>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <nav className="mt-3 flex gap-2 overflow-x-auto pb-1 lg:hidden [&::-webkit-scrollbar]:hidden">
          {navItems.map(({ href, label, icon: Icon }, index) => (
            <motion.a
              key={href}
              href={getLocalizedHref(href, language)}
              className="icon-bounce inline-flex shrink-0 items-center gap-2 rounded-full border border-primary/10 bg-primary/[0.07] px-3 py-2 text-sm font-medium text-foreground/75 transition-colors hover:border-primary/20 hover:bg-primary/10 hover:text-primary"
              initial={reduceMotion ? undefined : { opacity: 0, x: -16 }}
              animate={reduceMotion ? undefined : { opacity: 1, x: 0 }}
              transition={reduceMotion ? undefined : { delay: 0.2 + index * 0.08, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              <Icon className="h-4 w-4 transition-transform" />
              <span>{label}</span>
            </motion.a>
          ))}
        </nav>
      </div>
    </motion.header>
  );
}
