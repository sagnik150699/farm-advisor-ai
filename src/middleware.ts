import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const SUPPORTED_LANGUAGES = [
  'en', 'es', 'fr', 'de', 'it', 'pl', 'pt', 'uk',
  'nl', 'da', 'sv', 'ro', 'bg', 'ca', 'fi', 'ga', 'et', 'hu',
];

export function middleware(request: NextRequest) {
  const lang = request.nextUrl.searchParams.get('lang');
  const validLang =
    lang && SUPPORTED_LANGUAGES.includes(lang) ? lang : 'en';

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-lang', validLang);

  return NextResponse.next({
    request: { headers: requestHeaders },
  });
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)'],
};
