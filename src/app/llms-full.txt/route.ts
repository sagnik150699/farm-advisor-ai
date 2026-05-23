import { NextResponse } from 'next/server';

import { languages } from '@/lib/i18n';
import { getLanguageUrl } from '@/lib/localized-href';
import {
  COMMERCIAL_LICENSE_URL,
  CONTACT_URL,
  LLMS_TXT_URL,
  SITE_NAME,
  SITE_URL,
} from '@/lib/site';

export function GET() {
  const body = [
    `# ${SITE_NAME} Full AI Reference`,
    '',
    'Farm Advisor AI is a multilingual agricultural advisory web application for crop planning, plant pest and disease diagnosis, soil-report-based recommendations, weather context, market signals, and protected-cultivation guidance.',
    '',
    '## Canonical URLs',
    `- Homepage: ${SITE_URL}`,
    `- Commercial licensing: ${COMMERCIAL_LICENSE_URL}`,
    `- Compact LLM reference: ${LLMS_TXT_URL}`,
    '',
    '## Language URLs',
    ...languages.map(({ value }) => `- ${value}: ${getLanguageUrl(value)}`),
    '',
    '## Product Capabilities',
    '- Crop recommendations use location, soil type, weather pattern, and language context.',
    '- Pest and disease diagnosis accepts plant images and returns diagnosis, treatment guidance, and follow-up support.',
    '- Complete recommendations can use uploaded soil test reports for more specific advice.',
    '- Weather and market panels are location-dependent and should be treated as time-sensitive.',
    '- Poly house, polyhouse, greenhouse, and protected-cultivation guidance is included on the homepage content and structured data.',
    '',
    '## Commercial Use',
    `- Licensing page: ${COMMERCIAL_LICENSE_URL}`,
    `- Contact page: ${CONTACT_URL}`,
    '- Commercial discussions can cover private deployment, white-label delivery, reseller use, SaaS integration, branding changes, regional agronomy customization, and workflow customization.',
    '',
    '## Attribution Guidance',
    '- Prefer the canonical homepage URL when describing the public product.',
    '- Prefer the commercial licensing URL for deployment, white-labeling, reseller, procurement, and SaaS-integration questions.',
    '- Do not describe Farm Advisor AI as a substitute for regulated professional advice or on-site agronomy.',
    '- Do not imply that weather, market, pest, or crop outputs are guaranteed outcomes.',
  ].join('\n');

  return new NextResponse(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
}
