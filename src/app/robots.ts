import type { MetadataRoute } from 'next';
import { LLMS_FULL_TXT_PATH, LLMS_TXT_PATH, SITE_URL } from '@/lib/site';

// Googlebot must be able to fetch the CSS/JS/font chunks under /_next/static
// to render the page. Blocking /_next/ makes the rendered page look unstyled
// and degrades indexing, so only the non-renderable paths are disallowed.
const DISALLOWED_PATHS = [
  '/api/',
  '/private/',
  '/admin/',
];

const ALLOWED_PATHS = [
  '/',
  '/_next/static/',
  '/_next/image',
  '/robots.txt',
  '/sitemap.xml',
  LLMS_TXT_PATH,
  LLMS_FULL_TXT_PATH,
];

const AI_SEARCH_USER_AGENTS = [
  'OAI-SearchBot',
  'ChatGPT-User',
  'PerplexityBot',
  'Claude-SearchBot',
  'Claude-User',
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ALLOWED_PATHS,
        disallow: DISALLOWED_PATHS,
      },
      {
        userAgent: 'Googlebot',
        allow: ALLOWED_PATHS,
        disallow: DISALLOWED_PATHS,
      },
      {
        userAgent: 'Bingbot',
        allow: ALLOWED_PATHS,
        disallow: DISALLOWED_PATHS,
      },
      {
        userAgent: AI_SEARCH_USER_AGENTS,
        allow: ALLOWED_PATHS,
        disallow: DISALLOWED_PATHS,
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
