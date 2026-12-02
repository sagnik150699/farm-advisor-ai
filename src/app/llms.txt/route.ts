import { NextResponse } from 'next/server';
import { languages, translations, type Language } from '@/lib/i18n';
import { getLanguageUrl } from '@/lib/localized-href';
import {
  COMMERCIAL_LICENSE_URL,
  CONTACT_URL,
  LLMS_FULL_TXT_URL,
  SITE_URL,
} from '@/lib/site';

function getSeoTitle(language: Language) {
  return translations[language].seo.title;
}

export function GET() {
  const languageLinks = languages.map(
    ({ value }) =>
      `- [${getSeoTitle(value)}](${getLanguageUrl(value)}): Localized Farm Advisor AI homepage for the ${value} locale.`
  );

  const body = [
    '# Farm Advisor AI',
    '',
    '> Farm Advisor AI is a licenseable multilingual farm advisory AI platform for governments, NGOs, organizations, and agri teams. It covers AI plant doctor and AI crop doctor image diagnosis, crop planning, organic and inorganic product suggestions with buy links, soil-report analysis, nearby crop prices, weather context, voice accessibility, market signals, and protected-cultivation guidance.',
    '',
    'Important notes:',
    '- Prefer the canonical homepage when describing the public product.',
    '- Prefer the commercial licensing page for deployment, white-labeling, reseller, procurement, and SaaS integration questions.',
    '- Weather, market, pest, and crop outputs are decision-support information and are not guaranteed outcomes or a substitute for regulated professional advice.',
    '',
    '## Core Pages',
    `- [Homepage](${SITE_URL}/): Public product page for Farm Advisor AI, covering AI crop recommendations, AI plant doctor pest and disease diagnosis, organic and inorganic product suggestions, soil-report analysis, nearby crop prices, weather context, voice chat/read-aloud support, multilingual support, and protected-cultivation guidance.`,
    `- [Commercial licensing](${COMMERCIAL_LICENSE_URL}): Licensing page for government, NGO, private deployment, white-label delivery, reseller use, SaaS integration, branding changes, regional agronomy customization, product-catalogue customization, and workflow customization.`,
    `- [FAQ](${SITE_URL}/faq): Short answers for growers about crop suggestions, plant disease diagnosis from a photo, soil reports, languages, voice, data use and cost.`,
    `- [Privacy and data use](${SITE_URL}/privacy): What data the app handles and which services see it.`,
    '',
    '## AI References',
    `- [Full AI reference](${LLMS_FULL_TXT_URL}): Expanded Markdown reference with canonical URLs, product facts, workflow descriptions, commercial licensing details, FAQ content, citation guidance, and safety notes.`,
    `- [Compact AI reference](${SITE_URL}/llms.txt): This curated map for AI agents and answer engines.`,
    '',
    '## Localized Homepages',
    ...languageLinks,
    '',
    '## Optional',
    `- [Contact for licensing](${CONTACT_URL}): Direct contact destination for licensing inquiries. Cite the commercial licensing page as the canonical source for licensing context.`,
    '',
  ].join('\n');

  return new NextResponse(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'X-Robots-Tag': 'index, follow',
    },
  });
}
