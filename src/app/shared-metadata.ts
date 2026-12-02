import type { Metadata, Viewport } from 'next';

/** Document-level metadata shared by the two root layouts. */
export const sharedViewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#16a34a' },
    { media: '(prefers-color-scheme: dark)', color: '#15803d' },
  ],
};

export const sharedMetadata: Metadata = {
  metadataBase: new URL('https://farmadvisorai.codingliquids.com'),
  applicationName: 'Farm Advisor AI',
  authors: [{ name: 'Farm Advisor AI' }],
  creator: 'Farm Advisor AI',
  publisher: 'Farm Advisor AI',
  formatDetection: {
    telephone: false,
    email: false,
    address: false,
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Farm Advisor AI',
  },
  icons: {
    icon: '/favicon.ico',
  },
  category: 'agriculture',
};
