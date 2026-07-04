import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';
import { NextResponse } from 'next/server';

const intlMiddleware = createMiddleware(routing);

export default function middleware(req: any) {
  const pathname = req.nextUrl.pathname;
  
  if (pathname.includes('/admin') && !pathname.includes('/admin/login')) {
    const token = req.cookies.get('token');
    if (!token) {
      const url = req.nextUrl.clone();
      const localeMatch = pathname.match(/^\/(ar|en|it|de|fr|ru)/);
      const locale = localeMatch ? localeMatch[1] : 'ar';
      url.pathname = `/${locale}/admin/login`;
      return NextResponse.redirect(url);
    }
  }

  return intlMiddleware(req);
}

export const config = {
  // Match only internationalized pathnames
  matcher: ['/', '/(ar|en|it|de|fr|ru)/:path*', '/((?!api|_next|_vercel|.*\\..*).*)']
};
