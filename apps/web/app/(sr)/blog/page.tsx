import { ArrowRight, Rss } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { FinalCta } from '@/components/sections/FinalCta';
import { JsonLd } from '@/components/ui/JsonLd';
import { PageIntro } from '@/components/ui/PageIntro';
import { getContent } from '@/content';
import { blogCopy } from '@/content/blog-copy';
import { BLOG_CATEGORIES, BLOG_PATH, formatDate, getPublishedPosts, isoDate, postPath, readingMinutes } from '@/lib/blog';
import { basicMetadata, breadcrumbSchema, organizationSchema } from '@/lib/seo';

const content = getContent();

export const metadata: Metadata = {
  ...basicMetadata(content, { title: `otvori — ${blogCopy.title}`, description: blogCopy.description, path: BLOG_PATH }),
  alternates: { canonical: BLOG_PATH, types: { 'application/rss+xml': '/blog/rss.xml' } },
};

export default function BlogIndexPage() {
  const posts = getPublishedPosts();
  const categories = BLOG_CATEGORIES.filter((category) => posts.some((post) => post.data.category === category));
  return (
    <>
      <JsonLd
        data={[
          organizationSchema(),
          breadcrumbSchema([
            { name: content.meta.siteName, path: '/' },
            { name: blogCopy.eyebrow, path: BLOG_PATH },
          ]),
        ]}
      />
      <PageIntro eyebrow={blogCopy.eyebrow} title={blogCopy.h} sub={blogCopy.description}>
        <a href="/blog/rss.xml" className="mt-4 inline-flex min-h-11 items-center gap-2 text-[0.9375rem] font-semibold text-ink-soft hover:text-ink">
          <Rss className="size-4 text-terra-ink" strokeWidth={2.4} aria-hidden="true" />
          {blogCopy.rss}
        </a>
      </PageIntro>

      <div className="container-page pb-16 lg:pb-24">
        {posts.length === 0 ? <p className="lead">{blogCopy.empty}</p> : null}
        <div className="space-y-14">
          {categories.map((category) => (
            <section key={category} aria-labelledby={`blog-${category}`}>
              <h2 id={`blog-${category}`} className="eyebrow font-sans">
                {blogCopy.categories[category]}
              </h2>
              <ul className="mt-5 grid gap-5 md:grid-cols-2 lg:gap-6">
                {posts
                  .filter((post) => post.data.category === category)
                  .map((post) => (
                    <li key={post.data.slug}>
                      <Link
                        href={postPath(post.data.slug)}
                        className="card group flex h-full flex-col p-6 transition-transform duration-300 ease-out hover:-translate-y-1 sm:p-7"
                      >
                        <p className="text-[0.8125rem] text-muted">
                          <time dateTime={isoDate(post.data.date)}>{formatDate(post.data.date)}</time>
                          {' · '}
                          {readingMinutes(post.body)} {blogCopy.minutes}
                        </p>
                        <h3 className="mt-3 text-[1.5rem] leading-tight sm:text-[1.75rem]">{post.data.title}</h3>
                        <p className="mt-3 leading-relaxed text-ink-soft">{post.data.description}</p>
                        <span className="mt-auto flex items-center gap-2 pt-5 text-[0.9375rem] font-semibold text-ink">
                          {blogCopy.read}
                          <ArrowRight
                            className="size-4 text-terra-ink transition-transform duration-300 group-hover:translate-x-1"
                            strokeWidth={2.4}
                            aria-hidden="true"
                          />
                        </span>
                      </Link>
                    </li>
                  ))}
              </ul>
            </section>
          ))}
        </div>
      </div>

      <FinalCta content={{ ...content, finalCta: { title: blogCopy.ctaH, text: blogCopy.ctaP } }} />
    </>
  );
}
