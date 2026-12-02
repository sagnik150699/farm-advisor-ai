import { DM_Sans, Space_Grotesk } from 'next/font/google';

// Both fonts are loaded here, once, and shared by the layouts. Loading them
// in each layout file makes the build emit a shared chunk whose file name
// contains "%2C" (from the comma in the font list), which the prerender step
// then cannot find.
export const bodyFont = DM_Sans({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
});

export const headlineFont = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-headline',
  display: 'swap',
});

/** Classes for <body>: the two font variables plus the page frame. */
export const bodyClassName = `${bodyFont.variable} ${headlineFont.variable} font-body antialiased flex min-h-screen flex-col`;
