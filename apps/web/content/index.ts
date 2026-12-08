import { en } from './en';
import { sr } from './sr';
import type { Locale, SiteContent } from './types';

/** One entry per language. Serbian is the source of truth, English its translation. */
const dictionaries: Record<Locale, SiteContent> = { sr, en };

export const defaultLocale: Locale = 'sr';

export function getContent(locale: Locale = defaultLocale): SiteContent {
  return dictionaries[locale];
}

export type * from './types';
