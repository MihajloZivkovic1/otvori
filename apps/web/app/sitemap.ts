import type { MetadataRoute } from 'next';
import { getContent } from '@/content';
import { BLOG_PATH, getPublishedPosts, postPath } from '@/lib/blog';
import { abs, languageAlternates, type PageKey } from '@/lib/seo';

export const dynamic = 'force-static';

const PAGES: { key: PageKey; priority: number }[] = [
  { key: 'home', priority: 1 },
  { key: 'how', priority: 0.8 },
  { key: 'pricing', priority: 0.8 },
  { key: 'contact', priority: 0.5 },
];

/** Every indexable URL: the translated pages in both languages (with hreflang), the blog and its posts. */
export default function sitemap(): MetadataRoute.Sitemap {
  const translated = (['sr', 'en'] as const).flatMap((locale) =>
    PAGES.map(({ key, priority }) => ({
      url: abs(getContent(locale).routes[key]),
      changeFrequency: 'monthly' as const,
      priority: locale === 'sr' ? priority : priority * 0.8,
      alternates: {
        languages: Object.fromEntries(Object.entries(languageAlternates(key)).map(([lang, path]) => [lang, abs(path)])),
      },
    })),
  );
  const posts = getPublishedPosts();
  const blog = [
    { url: abs(BLOG_PATH), changeFrequency: 'weekly' as const, priority: 0.6, lastModified: posts[0]?.data.date },
    ...posts.map((post) => ({
      url: abs(postPath(post.data.slug)),
      lastModified: post.data.updated ?? post.data.date,
      changeFrequency: 'yearly' as const,
      priority: 0.5,
    })),
  ];
  return [...translated, ...blog];
}
