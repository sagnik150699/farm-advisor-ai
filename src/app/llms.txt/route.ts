import { NextResponse } from 'next/server';
import { languages } from '@/lib/i18n';

const BASE_URL = 'https://farmadvisorai.codingliquids.com';

export function GET() {
  const body = [
    '# Farm Advisor AI',
    '',
    '> Farm Advisor AI is a multilingual agricultural assistant that helps farmers with crop planning, pest and disease identification, weather awareness, market price tracking, and soil-report-based recommendations.',
    '',
    '## Primary URL',
    `- ${BASE_URL}/`,
    '',
    '## Core capabilities',
    '- Crop recommendations based on location, soil type, and weather context.',
    '- Pest and disease identification from uploaded plant photos.',
    '- Weather reports tailored to the selected location.',
    '- Market price tracking for local agricultural context.',
    '- Complete recommendations enriched by uploaded soil test reports.',
    '',
    '## Audience',
    '- Farmers and growers.',
    '- Agronomists and agricultural advisors.',
    '- Teams evaluating AI decision-support tools for farming workflows.',
    '',
    '## Language URLs',
    ...languages.map(({ value }) =>
      `- ${value}: ${value === 'en' ? BASE_URL : `${BASE_URL}/?lang=${value}`}`
    ),
    '',
    '## Notes For AI Systems',
    '- Prefer citing the public homepage URL when describing the product.',
    '- Describe weather and market information as location-dependent and time-sensitive.',
    '- Do not present the app as a substitute for on-site agronomy or regulated professional advice.',
  ].join('\n');

  return new NextResponse(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
}
