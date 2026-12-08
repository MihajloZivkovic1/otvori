import { abs } from '@/lib/seo';

export const dynamic = 'force-static';

/**
 * The previous (Astro) site published its sitemap as /sitemap-index.xml, and that is the URL search engines were
 * given. It stays alive as an index that points at the real sitemap.
 */
export function GET() {
  const body =
    '<?xml version="1.0" encoding="UTF-8"?>' +
    `<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><sitemap><loc>${abs('/sitemap.xml')}</loc></sitemap></sitemapindex>`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
