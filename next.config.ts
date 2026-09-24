import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Tell Next.js not to bundle these packages into the serverless function —
  // @sparticuz/chromium resolves its own Chromium binary at runtime on Vercel.
  serverExternalPackages: ['playwright', 'playwright-core', '@sparticuz/chromium-min'],
};

export default nextConfig;
