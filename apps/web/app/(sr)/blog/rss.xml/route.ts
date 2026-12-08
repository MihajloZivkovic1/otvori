import { blogCopy } from '@/content/blog-copy';
import { getPublishedPosts, rssFeed } from '@/lib/blog';

export const dynamic = 'force-static';

export function GET() {
  const feed = rssFeed(getPublishedPosts(), {
    title: `otvori — ${blogCopy.eyebrow}`,
    description: blogCopy.description,
    categories: blogCopy.categories,
  });
  return new Response(feed, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
