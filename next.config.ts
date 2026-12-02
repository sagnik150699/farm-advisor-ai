import type { NextConfig } from 'next';

/**
 * Read by vinext (the Next.js API surface on Vite) at build time. Only the
 * options vinext honours are set here: image patterns and response headers.
 */

// Every outside origin the pages talk to is named here, and nothing else is
// allowed. 'unsafe-inline' stays on scripts because the framework writes its
// hydration data as inline scripts in pre-rendered pages, where a per-request
// nonce is not possible.
// React's development build needs eval() for its debugging tools. The
// production build never uses it, so it is allowed in local development only.
const devOnlyEval = process.env.NODE_ENV === 'production' ? '' : " 'unsafe-eval'";

const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${devOnlyEval} https://challenges.cloudflare.com https://www.googletagmanager.com`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://placehold.co https://www.googletagmanager.com https://*.google-analytics.com",
  "font-src 'self' data:",
  "connect-src 'self' https://nominatim.openstreetmap.org https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com",
  "frame-src https://challenges.cloudflare.com",
  "media-src 'self' blob: data:",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  'upgrade-insecure-requests',
].join('; ');

const nextConfig: NextConfig = {
  experimental: {
    // An address that matches no route gets a real 404 page
    // (src/app/global-not-found.tsx).
    globalNotFound: true,
    serverActions: {
      // The upload forms accept files up to 4 MB, and base64 adds a third.
      // The default limit of 1 MB would reject most phone photos and reports.
      bodySizeLimit: '7mb',
    },
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
      },
    ],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: contentSecurityPolicy,
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            // The camera is for taking a plant photo in the browser; the
            // microphone is for voice dictation of follow-up questions.
            key: 'Permissions-Policy',
            value: 'camera=(self), microphone=(self), geolocation=(self)',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
