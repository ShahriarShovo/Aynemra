// middleware.ts
// Next.js Edge Middleware for route protection.
// Runs before every matched request — redirects unauthenticated users to /login
// and prevents authenticated users from re-visiting auth pages.

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Routes that require a valid session
const PROTECTED_PREFIXES = ['/dashboard', '/admin', '/builder'];

// Auth routes — redirect to dashboard if already logged in
const AUTH_ROUTES = ['/login', '/signup', '/forgot-password'];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Read the access token stored in cookies (set by the app on login)
  // NOTE: localStorage is not accessible in middleware (Edge runtime).
  // We rely on a lightweight httpOnly cookie that mirrors the token presence.
  const sessionCookie = request.cookies.get('auth_session')?.value;
  const isAuthenticated = !!sessionCookie;

  const isProtectedRoute = PROTECTED_PREFIXES.some((prefix) =>
    pathname.startsWith(prefix)
  );

  const isAuthRoute = AUTH_ROUTES.some((route) => pathname === route);

  // Redirect unauthenticated users away from protected routes
  if (isProtectedRoute && !isAuthenticated) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Redirect already-authenticated users away from auth pages
  if (isAuthRoute && isAuthenticated) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  // Apply middleware to all routes except static files, images, and Next.js internals
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|public|api).*)',
  ],
};
