// middleware.ts
// Next.js 16 proxy-compatible middleware for route protection and canonical host normalization.

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const PROTECTED_PREFIXES = ['/dashboard', '/admin', '/builder'];
const AUTH_ROUTES = ['/login', '/signup', '/forgot-password'];

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const host = request.headers.get('host') || '';

  // Enforce canonical www.aynemra.site origin on bare apex GET/HEAD requests
  // so localStorage, IndexedDB, and session cookies never split across origins
  // when external gateways redirect back to https://www.aynemra.site.
  if (
    (request.method === 'GET' || request.method === 'HEAD') &&
    host === 'aynemra.site'
  ) {
    const canonicalUrl = new URL(`https://www.aynemra.site${pathname}${search}`);
    return NextResponse.redirect(canonicalUrl, 308);
  }

  // Allow Playwright headless PDF export shell to render without auth cookies
  if (pathname.startsWith('/builder/') && pathname.endsWith('/export')) {
    return NextResponse.next();
  }

  const sessionCookie = request.cookies.get('auth_session')?.value;
  const roleCookie = request.cookies.get('role_session')?.value;
  const isAuthenticated = !!sessionCookie;
  const isAdmin = roleCookie === 'admin';

  if (pathname === '/' && isAuthenticated) {
    return NextResponse.redirect(
      new URL(
        isAdmin ? '/admin' : '/dashboard/templates',
        request.url
      )
    );
  }

  const isProtectedRoute = PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix));
  const isAuthRoute = AUTH_ROUTES.some((route) => pathname === route);

  if (isProtectedRoute && !isAuthenticated) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('next', pathname + search);
    return NextResponse.redirect(loginUrl);
  }

  if (pathname.startsWith('/admin') && roleCookie && !isAdmin) {
    return NextResponse.redirect(new URL('/dashboard/templates', request.url));
  }

  if (isAuthRoute && isAuthenticated && !request.nextUrl.searchParams.has('next')) {
    return NextResponse.redirect(new URL(isAdmin ? '/admin' : '/dashboard/templates', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|aynemra-meta.ico|public|api).*)'],
};
