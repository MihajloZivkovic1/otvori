import type { MetadataRoute } from 'next';
import { getContent } from '@/content';

export const dynamic = 'force-static';

export default function manifest(): MetadataRoute.Manifest {
  const content = getContent();
  return {
    name: content.meta.siteName,
    short_name: content.meta.siteName,
    description: content.meta.home.description,
    lang: content.htmlLang,
    start_url: '/',
    display: 'browser',
    background_color: '#f6efe3',
    theme_color: '#f6efe3',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  };
}
