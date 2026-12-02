// middleware.ts
// Next.js 16 proxy-compatible middleware for route protection.

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const PROTECTED_PREFIXES = ['/dashboard', '/admin', '/builder'];
const AUTH_ROUTES = ['/login', '/signup', '/forgot-password'];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow Playwright headless PDF export shell to render without auth cookies
  if (pathname.startsWith('/builder/') && pathname.endsWith('/export')) {
    return NextResponse.next();
  }

  const sessionCookie = request.cookies.get('auth_session')?.value;
  const roleCookie = request.cookies.get('role_session')?.value;
  const isAuthenticated = !!sessionCookie;
  const isAdmin = roleCookie === 'admin';

  const isProtectedRoute = PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix));
  const isAuthRoute = AUTH_ROUTES.some((route) => pathname === route);

  if (isProtectedRoute && !isAuthenticated) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (pathname.startsWith('/admin') && roleCookie && !isAdmin) {
    return NextResponse.redirect(new URL('/dashboard/templates', request.url));
  }

  if (isAuthRoute && isAuthenticated) {
    return NextResponse.redirect(new URL(isAdmin ? '/admin' : '/dashboard/templates', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|public|api).*)'],
};
