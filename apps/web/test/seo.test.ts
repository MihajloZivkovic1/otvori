import { describe, expect, it } from 'vitest';
import sitemap from '@/app/sitemap';
import { getContent } from '@/content';
import { breadcrumbSchema, faqSchema, languageAlternates, pageMetadata, softwareSchema } from '@/lib/seo';
import { pricing } from '@/lib/site';

const sr = getContent('sr');
const en = getContent('en');

describe('structured data', () => {
  it('lists the two monthly plans and the free trial as offers', () => {
    const schema = softwareSchema(sr);
    expect(schema['@type']).toBe('SoftwareApplication');
    expect(schema.offers.map((offer) => offer.price)).toEqual([pricing.starter.monthly, pricing.pro.monthly, 0]);
    expect(schema.offers[0]).toMatchObject({ priceCurrency: 'RSD', url: 'https://otvori.menu/cene/' });
    expect(softwareSchema(en).offers[0]?.url).toBe('https://otvori.menu/en/pricing/');
  });

  it('turns the FAQ groups into one FAQPage', () => {
    const schema = faqSchema(sr.faq.groups);
    const count = sr.faq.groups.reduce((sum, group) => sum + group.items.length, 0);
    expect(schema.mainEntity).toHaveLength(count);
    expect(schema.mainEntity[0]).toMatchObject({ '@type': 'Question', acceptedAnswer: { '@type': 'Answer' } });
  });

  it('numbers breadcrumbs from the home page', () => {
    const schema = breadcrumbSchema([
      { name: 'otvori', path: '/' },
      { name: 'Cene', path: '/cene/' },
    ]);
    expect(schema.itemListElement).toEqual([
      { '@type': 'ListItem', position: 1, name: 'otvori', item: 'https://otvori.menu/' },
      { '@type': 'ListItem', position: 2, name: 'Cene', item: 'https://otvori.menu/cene/' },
    ]);
  });
});

describe('metadata', () => {
  it('points every translated page at its counterpart', () => {
    expect(languageAlternates('pricing')).toEqual({ 'sr-Latn': '/cene/', en: '/en/pricing/', 'x-default': '/cene/' });
    const meta = pageMetadata(en, 'home');
    expect(meta.alternates).toEqual({ canonical: '/en/', languages: { 'sr-Latn': '/', en: '/en/', 'x-default': '/' } });
    expect(meta.openGraph).toMatchObject({ locale: 'en_US', url: '/en/' });
  });

  it('uses the share image of the language', () => {
    expect(JSON.stringify(pageMetadata(sr, 'home').openGraph)).toContain('/og.png');
    expect(JSON.stringify(pageMetadata(en, 'home').openGraph)).toContain('/og-en.png');
  });
});

describe('sitemap', () => {
  const urls = sitemap().map((entry) => entry.url);

  it('lists both languages, the blog and every published post, and nothing under /print/', () => {
    expect(urls).toContain('https://otvori.menu/');
    expect(urls).toContain('https://otvori.menu/en/');
    expect(urls).toContain('https://otvori.menu/en/pricing/');
    expect(urls).toContain('https://otvori.menu/blog/');
    expect(urls).toContain('https://otvori.menu/blog/kako-napraviti-qr-meni-za-restoran/');
    expect(urls.some((url) => url.includes('/print/'))).toBe(false);
    expect(new Set(urls).size).toBe(urls.length);
  });
});
