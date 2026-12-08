import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

export const dynamic = 'force-static';

const ROUTES = [
  { path: '/', priority: 1 },
  { path: '/kako-radi/', priority: 0.8 },
  { path: '/cene/', priority: 0.8 },
  { path: '/kontakt/', priority: 0.5 },
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  return ROUTES.map((route) => ({
    url: `${SITE_URL}${route.path}`,
    changeFrequency: 'monthly',
    priority: route.priority,
  }));
}
