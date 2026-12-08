import type { NextConfig } from 'next';

/**
 * Fully static site: `next build` writes plain HTML/CSS/JS to `dist/` (the folder deploy/Dockerfile.caddy copies
 * into the Caddy image as /srv/web). There is no server, no API route and no image optimiser.
 *
 * Build-time environment (same names the Astro site used, so the Docker build did not have to change):
 *   SITE_URL                 origin for canonical URLs, hreflang, sitemap, Open Graph and JSON-LD
 *   PUBLIC_ANALYTICS_SRC     \ optional cookieless analytics tag; the script is only emitted when both are set
 *   PUBLIC_ANALYTICS_DOMAIN  /
 */
const config: NextConfig = {
  output: 'export',
  distDir: 'dist',
  trailingSlash: true,
  reactStrictMode: true,
  images: { unoptimized: true },
  // Two root layouts (Serbian and English set a different <html lang>), so the 404 page is app/global-not-found.tsx.
  experimental: { globalNotFound: true },
  env: {
    NEXT_PUBLIC_SITE_URL: process.env.SITE_URL ?? 'https://otvori.menu',
    NEXT_PUBLIC_ANALYTICS_SRC: process.env.PUBLIC_ANALYTICS_SRC ?? '',
    NEXT_PUBLIC_ANALYTICS_DOMAIN: process.env.PUBLIC_ANALYTICS_DOMAIN ?? '',
    NEXT_PUBLIC_QUOTE_ENDPOINT: process.env.PUBLIC_QUOTE_ENDPOINT ?? '',
  },
};

export default config;
