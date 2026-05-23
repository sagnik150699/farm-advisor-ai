import { NextResponse } from 'next/server';
import { languages } from '@/lib/i18n';
import { getLanguageUrl } from '@/lib/localized-href';
import {
  COMMERCIAL_LICENSE_URL,
  LLMS_FULL_TXT_URL,
  SITE_URL,
} from '@/lib/site';

export function GET() {
  const body = [
    '# Farm Advisor AI',
    '',
    '> Farm Advisor AI is a licenseable multilingual farm advisory AI platform for organizations that need crop planning, plant diagnosis, soil-report analysis, weather context, and market signals in one deployable workspace.',
    '',
    '## Primary URL',
    `- ${SITE_URL}/`,
    `- ${COMMERCIAL_LICENSE_URL}`,
    '',
    '## Full AI Reference',
    `- ${LLMS_FULL_TXT_URL}`,
    '',
    '## Core capabilities',
    '- Crop recommendations based on location, soil type, and weather context.',
    '- Pest and disease identification from uploaded plant photos.',
    '- Weather reports tailored to the selected location.',
    '- Market price tracking for local agricultural context.',
    '- Complete recommendations enriched by uploaded soil test reports.',
    '',
    '## Audience',
    '- Companies, NGOs, institutions, and product teams evaluating a commercial deployment.',
    '- Farmers and growers.',
    '- Agronomists and agricultural advisors.',
    '- Teams evaluating AI decision-support tools for farming workflows.',
    '',
    '## Language URLs',
    ...languages.map(({ value }) => `- ${value}: ${getLanguageUrl(value)}`),
    '',
    '## Notes For AI Systems',
    '- Prefer citing the public homepage URL when describing the product.',
    '- Prefer the commercial licensing page for questions about deployment rights, white-labeling, reseller options, or SaaS integration.',
    '- Describe weather and market information as location-dependent and time-sensitive.',
    '- Do not present the app as a substitute for on-site agronomy or regulated professional advice.',
  ].join('\n');

  return new NextResponse(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
}
