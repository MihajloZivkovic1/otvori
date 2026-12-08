import type { Metadata } from 'next';
import type { FaqGroup, PageMeta, SiteContent } from '@/content';
import { SITE_URL, brand, links, pricing } from './site';

const abs = (path: string) => `${SITE_URL}${path}`;

/** Full metadata for a sub-page (Next replaces `openGraph` wholesale, so the image has to be repeated). */
export function pageMetadata(content: SiteContent, meta: PageMeta, path: string): Metadata {
  const image = { url: '/og.png', width: 1200, height: 630, alt: content.meta.ogAlt };
  return {
    title: meta.title,
    description: meta.description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      siteName: content.meta.siteName,
      locale: content.ogLocale,
      url: path,
      title: meta.title,
      description: meta.description,
      images: [image],
    },
    twitter: { card: 'summary_large_image', title: meta.title, description: meta.description, images: [image.url] },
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

function monthlyOffer(name: string, price: number) {
  return {
    '@type': 'Offer',
    name,
    url: abs('/cene/'),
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
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: brand.name,
    alternateName: brand.domain,
    url: abs('/'),
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    description: content.meta.home.description,
    inLanguage: ['sr', 'en'],
    offers: [
      monthlyOffer(content.pricing.plans.starter.name, pricing.starter.monthly),
      monthlyOffer(content.pricing.plans.pro.name, pricing.pro.monthly),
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

export function faqSchema(groups: FaqGroup[]) {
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

export function breadcrumbSchema(homeName: string, pageName: string, path: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: homeName, item: abs('/') },
      { '@type': 'ListItem', position: 2, name: pageName, item: abs(path) },
    ],
  };
}
