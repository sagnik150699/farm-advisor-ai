import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

import { AGENT_SEARCH_PATH, AGENT_SEARCH_STANDARD_PATH, handleAgentSearch } from '@/lib/agent-search';

const SUPPORTED_LANGUAGES = [
  'en', 'es', 'fr', 'de', 'it', 'pl', 'pt', 'uk',
  'nl', 'da', 'sv', 'ro', 'bg', 'ca', 'fi', 'ga', 'et', 'hu',
];

const DEFAULT_LANGUAGE = 'en';

/** HTML pages that have a Markdown twin, served when an agent asks for text/markdown. */
const MARKDOWN_TWINS: Record<string, string> = {
  '/': '/index.md',
  '/commercial-license': '/commercial-license.md',
  '/privacy': '/privacy.md',
  '/faq': '/faq.md',
};

function getPathLanguage(pathname: string) {
  const firstSegment = pathname.split('/').filter(Boolean)[0];
  return firstSegment && SUPPORTED_LANGUAGES.includes(firstSegment)
    ? firstSegment
    : null;
}

function wantsMarkdown(request: NextRequest): boolean {
  return (request.headers.get('accept') ?? '').toLowerCase().includes('text/markdown');
}

export function proxy(request: NextRequest) {
  const { nextUrl } = request;

  if (nextUrl.pathname === AGENT_SEARCH_PATH || nextUrl.pathname === AGENT_SEARCH_STANDARD_PATH) {
    // Route handlers cannot export the HTTP QUERY method, so it is answered here.
    return request.method === 'QUERY' ? handleAgentSearch(request) : NextResponse.next();
  }

  const langParam = nextUrl.searchParams.get('lang');
  const pathLang = getPathLanguage(nextUrl.pathname);

  if (pathLang === DEFAULT_LANGUAGE) {
    const redirectUrl = nextUrl.clone();
    redirectUrl.pathname =
      nextUrl.pathname.replace(/^\/en(?=\/|$)/, '') || '/';
    return NextResponse.redirect(redirectUrl, 308);
  }

  if (langParam) {
    const redirectUrl = nextUrl.clone();
    redirectUrl.searchParams.delete('lang');

    if (
      SUPPORTED_LANGUAGES.includes(langParam) &&
      langParam !== DEFAULT_LANGUAGE &&
      nextUrl.pathname === '/'
    ) {
      redirectUrl.pathname = `/${langParam}`;
    }

    return NextResponse.redirect(redirectUrl, 308);
  }

  const markdownPath = MARKDOWN_TWINS[nextUrl.pathname];
  if (markdownPath && wantsMarkdown(request)) {
    return NextResponse.rewrite(new URL(markdownPath, request.url));
  }

  // Language now comes from the route segment, not a request header, so
  // pages stay statically prerendered. Middleware only normalises legacy URLs.
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)',
    '/.well-known/search',
  ],
};
