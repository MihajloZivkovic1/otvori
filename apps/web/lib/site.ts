/**
 * Facts that do not depend on the language: outbound links, contact, prices.
 * Every link the site points at lives here, so a change is one edit.
 */

/** Production origin. Set at build time with SITE_URL (next.config.ts maps it to NEXT_PUBLIC_SITE_URL). */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://otvori.menu').replace(/\/+$/, '');

export const links = {
  register: 'https://app.otvori.menu/register',
  signIn: 'https://app.otvori.menu/login',
  demoMenu: 'https://kafeterija.otvori.menu/t/1',
  email: 'zdravo@otvori.menu',
  /** Where the quote form would POST once there is a backend; empty = the form composes a mailto instead. */
  quoteEndpoint: process.env.NEXT_PUBLIC_QUOTE_ENDPOINT ?? '',
} as const;

/** Optional analytics tag (build env PUBLIC_ANALYTICS_SRC + PUBLIC_ANALYTICS_DOMAIN); empty = no script. */
export const analytics = {
  src: process.env.NEXT_PUBLIC_ANALYTICS_SRC ?? '',
  domain: process.env.NEXT_PUBLIC_ANALYTICS_DOMAIN ?? '',
} as const;

export const brand = {
  name: 'otvori',
  domain: 'otvori.menu',
  city: 'Beograd',
  foundingYear: 2026,
} as const;

/** RSD. Yearly = 10 × monthly ("2 meseca gratis"). */
export const pricing = {
  currency: 'RSD',
  trialDays: 30,
  starter: { monthly: 1490, yearly: 14900 },
  pro: { monthly: 2990, yearly: 29900, includedVenues: 3, extraVenue: { monthly: 990, yearly: 9900 } },
  setup: { from: 6000, sameMenuVenue: 3000 },
} as const;

export type BillingPeriod = 'monthly' | 'yearly';
export type PlanKey = 'starter' | 'pro';

/** "1.490" — Serbian grouping, no decimals. */
export function formatRsd(amount: number): string {
  return Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function mailto(subject: string, body?: string): string {
  const params = [`subject=${encodeURIComponent(subject)}`];
  if (body) params.push(`body=${encodeURIComponent(body)}`);
  return `mailto:${links.email}?${params.join('&')}`;
}
