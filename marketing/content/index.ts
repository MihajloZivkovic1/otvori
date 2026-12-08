import { sr } from './sr';
import type { Locale, SiteContent } from './types';

/** One entry per language. English: add `en: en` here once `content/en.ts` exists. */
const dictionaries: Record<Locale, SiteContent> = { sr };

export const defaultLocale: Locale = 'sr';

export function getContent(locale: Locale = defaultLocale): SiteContent {
  return dictionaries[locale];
}

export type * from './types';
