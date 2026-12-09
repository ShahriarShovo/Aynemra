import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Tell Next.js not to bundle these packages into the serverless function —
  // @sparticuz/chromium resolves its own Chromium binary at runtime on Vercel.
  serverExternalPackages: ['playwright', 'playwright-core', '@sparticuz/chromium-min'],
  
  // Force Vercel to include playwright-core files (like browsers.json) in the
  // Serverless Function deployment package. Next.js trace misses them dynamically.
  outputFileTracingIncludes: {
    '/api/export': ['./node_modules/playwright-core/**/*'],
  },

  async rewrites() {
    return [
      // ─── Auth email/password rewrites ─────────────────────────────────────
      {
        source: '/accounts/password_reset/confirm/:uidb64/:token',
        destination: '/password-reset/confirm/:uidb64/:token',
      },
      {
        source: '/accounts/password_reset/confirm/:uidb64/:token/',
        destination: '/password-reset/confirm/:uidb64/:token',
      },
      {
        source: '/accounts/email/change/verify',
        destination: '/accounts/email_change/verify',
      },
      {
        source: '/accounts/email/change/verify/',
        destination: '/accounts/email_change/verify',
      },
      // ─── UddoktaPay callback rewrites ────────────────────────────────────────
      // UddoktaPay or gateway callbacks hitting frontend paths proxy to our API routes.
      {
        source: '/payments/callback/uddoktapay/success',
        destination: '/api/payment/uddoktapay/success',
      },
      {
        source: '/payments/callback/uddoktapay/success/',
        destination: '/api/payment/uddoktapay/success',
      },
      {
        source: '/payments/callback/uddoktapay/fail',
        destination: '/api/payment/uddoktapay/fail',
      },
      {
        source: '/payments/callback/uddoktapay/fail/',
        destination: '/api/payment/uddoktapay/fail',
      },
      {
        source: '/payments/callback/uddoktapay/cancel',
        destination: '/api/payment/uddoktapay/cancel',
      },
      {
        source: '/payments/callback/uddoktapay/cancel/',
        destination: '/api/payment/uddoktapay/cancel',
      },
    ];
  },
};

export default nextConfig;
