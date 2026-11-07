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
      {
        source: '/accounts/password_reset/confirm/:uidb64/:token/',
        destination: '/password-reset/confirm/:uidb64/:token',
      },
    ];
  },
};

export default nextConfig;
