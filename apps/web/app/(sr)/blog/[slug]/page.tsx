import { ArrowLeft } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { FaqAccordion } from '@/components/faq/FaqAccordion';
import { FinalCta } from '@/components/sections/FinalCta';
import { JsonLd } from '@/components/ui/JsonLd';
import { getContent } from '@/content';
import { blogCopy } from '@/content/blog-copy';
import { BLOG_PATH, articleSchema, formatDate, getPublishedPosts, isoDate, postPath, readingMinutes, renderMarkdown } from '@/lib/blog';
import { basicMetadata, breadcrumbSchema, faqSchema, organizationSchema } from '@/lib/seo';

const content = getContent();

type Params = { params: Promise<{ slug: string }> };

// Static export: only the published posts exist, anything else is the 404 page.
export const dynamicParams = false;

export function generateStaticParams() {
  return getPublishedPosts().map((post) => ({ slug: post.data.slug }));
}

const findPost = (slug: string) => getPublishedPosts().find((post) => post.data.slug === slug);

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const post = findPost((await params).slug);
  if (!post) return {};
  const meta = basicMetadata(content, {
    title: `${post.data.title} — otvori`,
    description: post.data.description,
    path: postPath(post.data.slug),
    type: 'article',
  });
  return {
    ...meta,
    openGraph: {
      ...meta.openGraph,
      type: 'article',
      publishedTime: isoDate(post.data.date),
      modifiedTime: isoDate(post.data.updated ?? post.data.date),
    },
  };
}

export default async function BlogPostPage({ params }: Params) {
  const post = findPost((await params).slug);
  if (!post) notFound();
  const { data, body } = post;
  const faq = [{ id: 'tekst', title: blogCopy.faq, items: data.faq }];
  return (
    <>
      <JsonLd
        data={[
          organizationSchema(),
          articleSchema(data, content.meta.ogImage),
          faqSchema(faq),
          breadcrumbSchema([
            { name: content.meta.siteName, path: '/' },
            { name: blogCopy.eyebrow, path: BLOG_PATH },
            { name: data.title, path: postPath(data.slug) },
          ]),
        ]}
      />
      <article className="container-page pb-16 pt-[calc(var(--header-h)+2rem)] lg:pb-24 lg:pt-[calc(var(--header-h)+3.5rem)]">
        <div className="mx-auto max-w-[44rem]">
          <Link href={BLOG_PATH} className="flex min-h-11 w-fit items-center gap-2 text-[0.9375rem] font-semibold text-ink-soft hover:text-ink">
            <ArrowLeft className="size-4 text-terra-ink" strokeWidth={2.4} aria-hidden="true" />
            {blogCopy.back}
          </Link>
          <p className="eyebrow mt-4">{blogCopy.categories[data.category]}</p>
          <h1 className="mt-4 text-[clamp(2rem,1.3rem+3.2vw,3.5rem)] leading-[1.06] tracking-[-0.025em]">{data.title}</h1>
          <p className="mt-5 text-[0.9375rem] text-muted">
            {blogCopy.published} <time dateTime={isoDate(data.date)}>{formatDate(data.date)}</time>
            {data.updated ? (
              <>
                {' · '}
                {blogCopy.updated} <time dateTime={isoDate(data.updated)}>{formatDate(data.updated)}</time>
              </>
            ) : null}
            {' · '}
            {readingMinutes(body)} {blogCopy.minutes}
          </p>
          <p className="lead mt-6">{data.description}</p>

          {/* Our own markdown from content/blog, rendered at build time. */}
          <div className="post mt-10" dangerouslySetInnerHTML={{ __html: renderMarkdown(body) }} />

          <section aria-labelledby="tekst-pitanja" className="mt-14">
            <h2 id="tekst-pitanja" className="mb-4 text-[1.75rem] sm:text-[2rem]">
              {blogCopy.faq}
            </h2>
            <FaqAccordion groups={faq} showGroupTitles={false} />
          </section>
        </div>
      </article>

      <FinalCta content={{ ...content, finalCta: { title: blogCopy.ctaH, text: blogCopy.ctaP } }} />
    </>
  );
}
