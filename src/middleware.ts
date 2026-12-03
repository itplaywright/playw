import createMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from 'next/server';
import { routing } from './i18n/routing';

const intlMiddleware = createMiddleware(routing);
const ENGLISH_ONLY_COUNTRIES = new Set(['US', 'GB', 'CA', 'AU', 'NZ', 'IE']);

export default function middleware(request: NextRequest) {
  const country = request.headers.get('x-vercel-ip-country')?.toUpperCase() || '';
  const isEnglishOnlyCountry = ENGLISH_ONLY_COUNTRIES.has(country);

  if (isEnglishOnlyCountry) {
    const { pathname, search } = request.nextUrl;
    const isUkOrRu = pathname === '/uk' || pathname.startsWith('/uk/') || pathname === '/ru' || pathname.startsWith('/ru/');
    const isEn = pathname === '/en' || pathname.startsWith('/en/');

    if (isUkOrRu) {
      const stripped = pathname.replace(/^\/(uk|ru)/, '') || '';
      const url = new URL(`/en${stripped}${search}`, request.url);
      const res = NextResponse.redirect(url);
      res.cookies.set('geo_en_only', '1', { path: '/', sameSite: 'lax' });
      res.cookies.set('NEXT_LOCALE', 'en', { path: '/', sameSite: 'lax' });
      return res;
    }

    if (!isEn) {
      const url = new URL(`/en${pathname === '/' ? '' : pathname}${search}`, request.url);
      const res = NextResponse.redirect(url);
      res.cookies.set('geo_en_only', '1', { path: '/', sameSite: 'lax' });
      res.cookies.set('NEXT_LOCALE', 'en', { path: '/', sameSite: 'lax' });
      return res;
    }

    const res = intlMiddleware(request);
    res.cookies.set('geo_en_only', '1', { path: '/', sameSite: 'lax' });
    return res;
  }

  const res = intlMiddleware(request);
  if (request.cookies.has('geo_en_only')) {
    res.cookies.delete('geo_en_only');
  }
  return res;
}

export const config = {
  // Match only internationalized pathnames
  matcher: ['/', '/(uk|en|ru)/:path*', '/((?!api|_next|_vercel|.*\\..*).*)']
};
