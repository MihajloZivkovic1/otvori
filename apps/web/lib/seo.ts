import type { Metadata } from 'next';
import { getContent, type FaqItem, type Locale, type SiteContent } from '@/content';
import { SITE_URL, brand, links, pricing } from './site';

export const abs = (path: string) => `${SITE_URL}${path}`;

/** The pages that exist in both languages; the key picks the path from `content.routes` and the text from `content.meta`. */
export type PageKey = 'home' | 'how' | 'pricing' | 'contact';

const LOCALES: Locale[] = ['sr', 'en'];

/** hreflang map for a page that exists in every language (x-default = Serbian). */
export function languageAlternates(key: PageKey): Record<string, string> {
  const map: Record<string, string> = {};
  for (const locale of LOCALES) map[getContent(locale).htmlLang] = getContent(locale).routes[key];
  map['x-default'] = getContent('sr').routes[key];
  return map;
}

export function ogImage(content: SiteContent) {
  return { url: content.meta.ogImage, width: 1200, height: 630, alt: content.meta.ogAlt };
}

/** Site-wide defaults, set once by each language's root layout. */
export function rootMetadata(content: SiteContent): Metadata {
  return {
    metadataBase: new URL(SITE_URL),
    applicationName: content.meta.siteName,
    formatDetection: { telephone: false },
    ...pageMetadata(content, 'home'),
  };
}

/** Full metadata for one of the translated pages (Next replaces `openGraph` wholesale, so the image is repeated). */
export function pageMetadata(content: SiteContent, key: PageKey): Metadata {
  const meta = content.meta[key];
  const path = content.routes[key];
  return {
    ...basicMetadata(content, { title: meta.title, description: meta.description, path }),
    alternates: { canonical: path, languages: languageAlternates(key) },
  };
}

/** Metadata for a page that exists in one language only (blog). */
export function basicMetadata(
  content: SiteContent,
  page: { title: string; description: string; path: string; type?: 'website' | 'article' },
): Metadata {
  const image = ogImage(content);
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: page.path },
    openGraph: {
      type: page.type ?? 'website',
      siteName: content.meta.siteName,
      locale: content.ogLocale,
      url: page.path,
      title: page.title,
      description: page.description,
      images: [image],
    },
    twitter: { card: 'summary_large_image', title: page.title, description: page.description, images: [image.url] },
  };
}

export function organizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: brand.name,
    alternateName: brand.domain,
    url: abs('/'),
    logo: abs('/icon-512.png'),
    email: links.email,
    address: { '@type': 'PostalAddress', addressLocality: brand.city, addressCountry: 'RS' },
  };
}

function monthlyOffer(name: string, price: number, url: string) {
  return {
    '@type': 'Offer',
    name,
    url,
    price,
    priceCurrency: pricing.currency,
    availability: 'https://schema.org/InStock',
    priceSpecification: {
      '@type': 'UnitPriceSpecification',
      price,
      priceCurrency: pricing.currency,
      referenceQuantity: { '@type': 'QuantitativeValue', value: 1, unitCode: 'MON' },
    },
  };
}

/** SoftwareApplication with the two monthly plans and the free trial as offers. */
export function softwareSchema(content: SiteContent) {
  const pricingUrl = abs(content.routes.pricing);
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: brand.name,
    alternateName: brand.domain,
    url: abs(content.routes.home),
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    description: content.meta.home.description,
    inLanguage: ['sr', 'en'],
    offers: [
      monthlyOffer(content.pricing.plans.starter.name, pricing.starter.monthly, pricingUrl),
      monthlyOffer(content.pricing.plans.pro.name, pricing.pro.monthly, pricingUrl),
      {
        '@type': 'Offer',
        name: content.cta.primary,
        url: links.register,
        price: 0,
        priceCurrency: pricing.currency,
        eligibleDuration: { '@type': 'QuantitativeValue', value: pricing.trialDays, unitCode: 'DAY' },
      },
    ],
  };
}

export function faqSchema(groups: { items: FaqItem[] }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: groups.flatMap((group) =>
      group.items.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: { '@type': 'Answer', text: item.a },
      })),
    ),
  };
}

/** Breadcrumb trail, first crumb = the home page. */
export function breadcrumbSchema(crumbs: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: abs(crumb.path),
    })),
  };
}

/** Home → one of the translated pages. */
export function pageBreadcrumb(content: SiteContent, name: string, key: PageKey) {
  return breadcrumbSchema([
    { name: content.meta.siteName, path: content.routes.home },
    { name, path: content.routes[key] },
  ]);
}
