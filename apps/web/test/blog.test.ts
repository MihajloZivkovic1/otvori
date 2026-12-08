import { describe, expect, it } from 'vitest';
import {
  articleSchema,
  formatDate,
  isoDate,
  loadPosts,
  parsePost,
  postPath,
  publishedPosts,
  readingMinutes,
  renderMarkdown,
  rssFeed,
} from '@/lib/blog';

const frontmatter = (extra = '') => `---
title: 'Kako napraviti QR meni za restoran'
description: 'Praktičan vodič: šta ti treba, kako da uneseš meni i kako da štampaš kodove za stolove.'
slug: kako-napraviti-qr-meni
date: 2026-10-29
keyword: qr meni za restoran
category: smena
faq:
  - q: 'Koliko traje da se napravi QR meni?'
    a: 'Za kafić sa 40 stavki, sat vremena ako imaš cene na papiru.'
${extra}---

Tekst.
`;

describe('blog helpers', () => {
  it('formats dates in Serbian and as ISO', () => {
    const date = new Date('2026-10-29T00:00:00Z');
    expect(formatDate(date)).toBe('29. oktobar 2026.');
    expect(isoDate(date)).toBe('2026-10-29');
  });

  it('estimates the reading time from the body, not the frontmatter', () => {
    expect(readingMinutes('reč '.repeat(600))).toBe(3);
    expect(readingMinutes(frontmatter())).toBe(1);
  });

  it('hides posts dated in the future and sorts the rest newest first', () => {
    const post = (slug: string, date: string) => parsePost(frontmatter().replace('kako-napraviti-qr-meni', slug).replace('2026-10-29', date));
    const list = publishedPosts([post('a', '2026-10-01'), post('b', '2027-01-01'), post('c', '2026-10-20')], new Date('2026-11-01'));
    expect(list.map((item) => item.data.slug)).toEqual(['c', 'a']);
  });

  it('builds the post URL with a trailing slash', () => {
    expect(postPath('kako-napraviti-qr-meni')).toBe('/blog/kako-napraviti-qr-meni/');
  });
});

describe('frontmatter', () => {
  it('parses a valid post', () => {
    const post = parsePost(frontmatter('updated: 2026-11-02\n'));
    expect(post.data).toMatchObject({ slug: 'kako-napraviti-qr-meni', category: 'smena', keyword: 'qr meni za restoran' });
    expect(isoDate(post.data.updated!)).toBe('2026-11-02');
    expect(post.body.trim()).toBe('Tekst.');
  });

  it('names the file and the field when something is wrong', () => {
    expect(() => parsePost(frontmatter().replace('category: smena', 'category: recepti'), 'x.md')).toThrow(/x\.md: "category"/);
    expect(() => parsePost(frontmatter().replace('kako-napraviti-qr-meni', 'Kako Napraviti'), 'x.md')).toThrow(/x\.md: "slug"/);
    expect(() => parsePost(frontmatter().replace(/faq:[\s\S]*?papiru\.'\n/, 'faq: []\n'), 'x.md')).toThrow(/x\.md: "faq"/);
  });

  it('accepts every post in content/blog', () => {
    const posts = loadPosts();
    expect(posts.length).toBeGreaterThanOrEqual(5);
    expect(new Set(posts.map((post) => post.data.slug)).size).toBe(posts.length);
  });
});

describe('rendering', () => {
  it('renders markdown, wraps tables and repairs the old section anchors', () => {
    const html = renderMarkdown('## Naslov\n\nVidi [cene](/#cene) i [kako radi](/#kako).\n\n| A | B |\n| - | - |\n| 1 | 2 |\n');
    expect(html).toContain('<h2>Naslov</h2>');
    expect(html).toContain('href="/#cene"');
    expect(html).toContain('href="/#kako-radi"');
    expect(html).toContain('<div class="post-table"><table>');
  });

  it('describes the post as an Article', () => {
    const schema = articleSchema(parsePost(frontmatter()).data, '/og.png');
    expect(schema).toMatchObject({
      '@type': 'Article',
      datePublished: '2026-10-29',
      dateModified: '2026-10-29',
      image: 'https://otvori.menu/og.png',
      mainEntityOfPage: { '@id': 'https://otvori.menu/blog/kako-napraviti-qr-meni/' },
    });
  });

  it('writes a valid RSS feed with escaped text', () => {
    const post = parsePost(frontmatter().replace('Kako napraviti QR meni za restoran', 'Meni & kodovi <za> restoran'));
    const feed = rssFeed([post], { title: 'otvori — Blog', description: 'Opis', categories: { smena: 'Smena', poslovanje: 'Poslovanje', uporedbe: 'Uporedbe' } });
    expect(feed.startsWith('<?xml version="1.0" encoding="UTF-8"?><rss version="2.0">')).toBe(true);
    expect(feed).toContain('<title>Meni &amp; kodovi &lt;za&gt; restoran</title>');
    expect(feed).toContain('<link>https://otvori.menu/blog/kako-napraviti-qr-meni/</link>');
    expect(feed).toContain('<language>sr-Latn</language>');
  });
});
