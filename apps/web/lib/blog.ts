/**
 * Blog: the posts are `content/blog/*.md` (Serbian, latin). The frontmatter `slug` is the URL (`/blog/<slug>/`),
 * `keyword` is the search query the post targets, `faq` renders as the accordion at the end of the post and as
 * FAQPage JSON-LD. Everything here runs at build time only (pages, RSS feed, sitemap) and in the tests.
 */
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { marked } from 'marked';
import { abs } from './seo';
import { brand } from './site';

export const BLOG_CATEGORIES = ['smena', 'poslovanje', 'uporedbe'] as const;
export type BlogCategory = (typeof BLOG_CATEGORIES)[number];

export interface PostMeta {
  title: string;
  description: string;
  slug: string;
  date: Date;
  updated?: Date;
  keyword: string;
  category: BlogCategory;
  faq: { q: string; a: string }[];
}

export interface Post {
  data: PostMeta;
  /** The markdown body, without the frontmatter. */
  body: string;
}

export const BLOG_PATH = '/blog/';
export const BLOG_DIR = path.join(process.cwd(), 'content/blog');

export function postPath(slug: string): string {
  return `${BLOG_PATH}${slug}/`;
}

/** "29. oktobar 2026." — Serbian latin, long month. */
export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('sr-Latn-RS', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(date);
}

/** ISO date (YYYY-MM-DD) for <time datetime> and JSON-LD. */
export function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Whole minutes at ~200 words a minute, never under 1. */
export function readingMinutes(markdown: string): number {
  const words = markdown
    .replace(/^---[\s\S]*?---/, '')
    .replace(/[#>*_`[\]()]/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

/** Newest first; a post dated in the future is left out of the list, the feed and the sitemap. */
export function publishedPosts<T extends { data: PostMeta }>(posts: T[], now = new Date()): T[] {
  return posts
    .filter((post) => post.data.date.getTime() <= now.getTime())
    .sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function toDate(value: unknown, file: string, field: string): Date {
  const date = value instanceof Date ? value : new Date(String(value));
  if (Number.isNaN(date.getTime())) throw new Error(`${file}: "${field}" is not a date`);
  return date;
}

/** Validates one post's frontmatter; a mistake fails the build with the file name instead of shipping a broken page. */
export function parsePost(source: string, file = 'post'): Post {
  const { data, content } = matter(source);
  const fail = (message: string): never => {
    throw new Error(`${file}: ${message}`);
  };
  const text = (field: string, min: number, max = Infinity): string => {
    const value: unknown = data[field];
    if (typeof value !== 'string' || value.length < min || value.length > max) {
      return fail(`"${field}" must be a string of ${min}${max === Infinity ? '+' : `–${max}`} characters`);
    }
    return value;
  };
  const slug = text('slug', 1);
  if (!SLUG.test(slug)) fail('"slug" must be lowercase words separated by dashes');
  const category = text('category', 1) as BlogCategory;
  if (!BLOG_CATEGORIES.includes(category)) fail(`"category" must be one of ${BLOG_CATEGORIES.join(', ')}`);
  const rawFaq: unknown = data.faq;
  if (!Array.isArray(rawFaq) || rawFaq.length < 1 || rawFaq.length > 8) fail('"faq" must list 1–8 questions');
  const faq = (rawFaq as { q?: unknown; a?: unknown }[]).map((item) => {
    if (typeof item?.q !== 'string' || item.q.length < 5 || typeof item?.a !== 'string' || item.a.length < 20) {
      fail('every "faq" entry needs a question (q) and an answer (a)');
    }
    return { q: item.q as string, a: item.a as string };
  });
  return {
    data: {
      title: text('title', 10),
      description: text('description', 50, 200),
      slug,
      date: toDate(data.date, file, 'date'),
      updated: data.updated === undefined ? undefined : toDate(data.updated, file, 'updated'),
      keyword: text('keyword', 3),
      category,
      faq,
    },
    body: content,
  };
}

/** Every post on disk, unfiltered. */
export function loadPosts(dir = BLOG_DIR): Post[] {
  const posts = fs
    .readdirSync(dir)
    .filter((file) => file.endsWith('.md'))
    .map((file) => parsePost(fs.readFileSync(path.join(dir, file), 'utf8'), file));
  const seen = new Set<string>();
  for (const post of posts) {
    if (seen.has(post.data.slug)) throw new Error(`content/blog: the slug "${post.data.slug}" is used twice`);
    seen.add(post.data.slug);
  }
  return posts;
}

export function getPublishedPosts(now = new Date()): Post[] {
  return publishedPosts(loadPosts(), now);
}

/**
 * The landing page's sections used to be `#kako` and `#dobijas`; the posts (and old links out there) still point at
 * them. The landing page keeps both anchors, this only spares the reader the detour.
 */
const LEGACY_ANCHORS: Record<string, string> = { '/#kako': '/#kako-radi', '/#dobijas': '/#sta-dobijas' };

/** Markdown → HTML. The source is our own repository, so the output is trusted. */
export function renderMarkdown(markdown: string): string {
  const html = marked.parse(markdown, { async: false, gfm: true });
  return html
    .replace(/href="(\/#[a-z-]+)"/g, (match, href: string) => (LEGACY_ANCHORS[href] ? `href="${LEGACY_ANCHORS[href]}"` : match))
    .replace(/<table>/g, '<div class="post-table"><table>')
    .replace(/<\/table>/g, '</table></div>');
}

export function articleSchema(post: PostMeta, image: string) {
  const url = abs(postPath(post.slug));
  const organization = { '@type': 'Organization', name: brand.name, url: abs('/') };
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.description,
    keywords: post.keyword,
    articleSection: post.category,
    inLanguage: 'sr-Latn',
    datePublished: isoDate(post.date),
    dateModified: isoDate(post.updated ?? post.date),
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    image: abs(image),
    author: organization,
    publisher: { ...organization, logo: { '@type': 'ImageObject', url: abs('/icon-512.png') } },
  };
}

const xml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

/** RSS 2.0 feed of the published posts. */
export function rssFeed(posts: Post[], feed: { title: string; description: string; categories: Record<BlogCategory, string> }): string {
  const items = posts
    .map(({ data }) => {
      const link = abs(postPath(data.slug));
      return (
        `<item><title>${xml(data.title)}</title><link>${link}</link><guid isPermaLink="true">${link}</guid>` +
        `<description>${xml(data.description)}</description><pubDate>${data.date.toUTCString()}</pubDate>` +
        `<category>${xml(feed.categories[data.category])}</category></item>`
      );
    })
    .join('');
  return (
    `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${xml(feed.title)}</title>` +
    `<description>${xml(feed.description)}</description><link>${abs(BLOG_PATH)}</link><language>sr-Latn</language>` +
    `${items}</channel></rss>`
  );
}
