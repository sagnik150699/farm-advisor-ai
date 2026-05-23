import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const SUPPORTED_LANGUAGES = [
  'en', 'es', 'fr', 'de', 'it', 'pl', 'pt', 'uk',
  'nl', 'da', 'sv', 'ro', 'bg', 'ca', 'fi', 'ga', 'et', 'hu',
];

const DEFAULT_LANGUAGE = 'en';

function getPathLanguage(pathname: string) {
  const firstSegment = pathname.split('/').filter(Boolean)[0];
  return firstSegment && SUPPORTED_LANGUAGES.includes(firstSegment)
    ? firstSegment
    : null;
}

export function middleware(request: NextRequest) {
  const { nextUrl } = request;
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

  const validLang = pathLang ?? DEFAULT_LANGUAGE;

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-lang', validLang);

  return NextResponse.next({
    request: { headers: requestHeaders },
  });
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)'],
};
