import path from 'node:path';
import type { NextConfig } from 'next';

/**
 * Fully static site: `next build` writes plain HTML/CSS/JS to `out/`, so it runs on Vercel, Caddy or any file host.
 * There is no server, no API route and no image optimiser.
 */
const config: NextConfig = {
  output: 'export',
  trailingSlash: true,
  reactStrictMode: true,
  images: { unoptimized: true },
  // This folder lives inside the qr-menu monorepo but is its own project with its own lockfile.
  turbopack: { root: path.resolve(import.meta.dirname) },
  outputFileTracingRoot: path.resolve(import.meta.dirname),
};

export default config;
