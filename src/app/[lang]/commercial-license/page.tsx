import { notFound, permanentRedirect } from 'next/navigation';
import type { Metadata } from 'next';

import { defaultLanguage, languages, type Language } from '@/lib/i18n';
import {
  buildLicenseMetadata,
  CommercialLicenseContent,
} from '../../(en)/commercial-license/license-content';

const LANGUAGE_CODES = languages.map(({ value }) => value);

function isSupportedLanguageParam(lang: string): lang is Language {
  return (LANGUAGE_CODES as readonly string[]).includes(lang);
}

export function generateStaticParams() {
  return languages
    .filter(({ value }) => value !== defaultLanguage)
    .map(({ value }) => ({ lang: value }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;

  if (!isSupportedLanguageParam(lang) || lang === defaultLanguage) {
    return {};
  }

  return buildLicenseMetadata(lang);
}

export default async function LocalizedCommercialLicense({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;

  if (lang === defaultLanguage) {
    permanentRedirect('/commercial-license');
  }

  if (!isSupportedLanguageParam(lang)) {
    notFound();
  }

  return <CommercialLicenseContent lang={lang} />;
}
