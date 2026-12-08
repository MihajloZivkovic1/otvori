import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';

const sr = getContent('sr');
const en = getContent('en');

/** Every key path of an object, so the two dictionaries can be compared by shape. */
function shape(value: unknown, prefix = ''): string[] {
  if (Array.isArray(value)) return [`${prefix}[${value.length}]`, ...value.flatMap((item, i) => shape(item, `${prefix}[${i}]`))];
  if (value && typeof value === 'object') return Object.entries(value).flatMap(([key, v]) => shape(v, `${prefix}.${key}`));
  return [prefix];
}

describe('content', () => {
  it('has the same structure in both languages (same sections, same number of items)', () => {
    // The blog is Serbian only, so its footer link is the one entry English does not have.
    const withoutBlog = structuredClone(sr);
    for (const column of withoutBlog.footer.columns) column.links = column.links.filter((link) => link.href !== '/blog/');
    expect(shape(en)).toEqual(shape(withoutBlog));
  });

  it('draws the hero highlight from the title', () => {
    for (const content of [sr, en]) expect(content.hero.title).toContain(content.hero.titleHighlight);
  });

  it('keeps English visitors on the English pages', () => {
    for (const link of [...en.nav.links, ...en.footer.columns.flatMap((column) => column.links)]) {
      if (link.href.startsWith('/')) expect(link.href.startsWith('/en/')).toBe(true);
    }
    expect(Object.values(en.routes).every((path) => path.startsWith('/en/') && path.endsWith('/'))).toBe(true);
    expect(sr.langSwitch.href).toBe(en.routes.home);
    expect(en.langSwitch.href).toBe(sr.routes.home);
  });

  it('starts the demo menu in the language of the page', () => {
    expect(sr.demoMenu.ui.primary.langName).toBe('SR');
    expect(en.demoMenu.ui.primary.langName).toBe('EN');
    expect(en.demoMenu.categories[0]?.items[1]?.name).toEqual({ primary: 'Serbian coffee', alt: 'Domaća kafa' });
  });

  it('marks every invented testimonial as a placeholder', () => {
    for (const content of [sr, en]) expect(content.proof.testimonials.every((t) => t.placeholder)).toBe(true);
  });

  it('never mentions online payment (the feature is not released)', () => {
    for (const content of [sr, en]) expect(JSON.stringify(content)).not.toMatch(/IPS|plaćanje karticom|pay by card|online payment/i);
  });
});
