import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  async redirects() {
    // Keep old API endpoints available for existing integrations (notably Telegram).
    // Only named public hosts redirect; preview deployments remain independent.
    return ["itplatform-three\\.vercel\\.app", "playwrightplatform\\.vercel\\.app", "www\\.qacode\\.online"].map(value => ({
      source: "/:path((?!api(?:/|$)|_next(?:/|$)|_vercel(?:/|$)).*)",
      has: [{ type: "host" as const, value }],
      destination: "https://qacode.online/:path",
      permanent: true,
    }));
  },
  async headers() {
    return [{ source: "/vendor/monaco/0.55.1/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] }];
  },
  env: {
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL ||
      (process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL
        : "http://localhost:3000"),
  },
};

export default withNextIntl(nextConfig);
