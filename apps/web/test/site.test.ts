import { describe, expect, it } from 'vitest';
import { pluralForm } from '@/lib/plural';
import { formatRsd, mailto, pricing } from '@/lib/site';

describe('prices', () => {
  it('groups thousands the Serbian way', () => {
    expect(formatRsd(990)).toBe('990');
    expect(formatRsd(1490)).toBe('1.490');
    expect(formatRsd(29900)).toBe('29.900');
    expect(formatRsd(1234567)).toBe('1.234.567');
  });

  it('charges ten months for a year', () => {
    expect(pricing.starter.yearly).toBe(pricing.starter.monthly * 10);
    expect(pricing.pro.yearly).toBe(pricing.pro.monthly * 10);
    expect(pricing.pro.extraVenue.yearly).toBe(pricing.pro.extraVenue.monthly * 10);
  });
});

describe('mailto', () => {
  it('encodes the subject and the body', () => {
    expect(mailto('Upit: unos menija', 'Lokal: Kafe & Bar\nStolova: 18')).toBe(
      'mailto:zdravo@otvori.menu?subject=Upit%3A%20unos%20menija&body=Lokal%3A%20Kafe%20%26%20Bar%0AStolova%3A%2018',
    );
    expect(mailto('Pitanje')).toBe('mailto:zdravo@otvori.menu?subject=Pitanje');
  });
});

describe('plural forms', () => {
  const sr = ['stavka', 'stavke', 'stavki'] as const;
  const en = ['item', 'items', 'items'] as const;

  it('follows the Serbian rules', () => {
    expect([1, 2, 4, 5, 11, 12, 14, 21, 22, 25, 101].map((n) => pluralForm(n, sr))).toEqual([
      'stavka',
      'stavke',
      'stavke',
      'stavki',
      'stavki',
      'stavki',
      'stavki',
      'stavka',
      'stavke',
      'stavki',
      'stavka',
    ]);
  });

  it('uses "1 or not 1" for a two-form language', () => {
    expect([1, 2, 5, 21, 101].map((n) => pluralForm(n, en))).toEqual(['item', 'items', 'items', 'items', 'items']);
  });
});
