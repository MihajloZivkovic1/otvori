import { describe, expect, it } from 'vitest';
import { cardModel, qrPath, safeImageUrl } from '@/lib/qr-card';

describe('print card', () => {
  it('keeps the query parameters as plain text', () => {
    const payload = 'x"><img src=x onerror="window.pwned=1"><svg';
    const card = cardModel(new URLSearchParams({ venue: '<b>Kafe</b>', table: '7', qr: payload, lang: 'sr' }));
    expect(card.title).toBe('<b>Kafe</b> — Sto 7');
    expect(card.tableLabel).toBe('Sto 7');
    expect(card.shortUrl).toBe(payload);
    expect(card.qrData).toBe(payload);
    expect(card.htmlLang).toBe('sr-Latn');
    expect(card.tagline).toBe('Skeniraj. Otvori. Naruči.');
  });

  it('only loads http(s) images from the query string', () => {
    expect(safeImageUrl('javascript:alert(1)')).toBeNull();
    expect(safeImageUrl('data:image/png;base64,AAAA')).toBeNull();
    expect(safeImageUrl(null)).toBeNull();
    expect(safeImageUrl('https://cdn.example/logo.png')).toBe('https://cdn.example/logo.png');
    const card = cardModel(new URLSearchParams({ table: '1', qrImage: 'data:text/html,<script>1</script>', logo: 'ftp://x/y' }));
    expect(card.qrImage).toBeNull();
    expect(card.logo).toBeNull();
  });

  it('shows a ready QR image and the short link in English', () => {
    const card = cardModel(
      new URLSearchParams({ table: '3', qrImage: 'https://api.otvori.menu/qr.png', url: 'kafe.otvori.menu/t/3', lang: 'en' }),
    );
    expect(card.qrImage).toBe('https://api.otvori.menu/qr.png');
    expect(card.shortUrl).toBe('kafe.otvori.menu/t/3');
    expect(card.tableLabel).toBe('Table 3');
    expect(card.htmlLang).toBe('en');
  });

  it('prints the venue name when there is no table and strips the scheme from the link', () => {
    const card = cardModel(new URLSearchParams({ venue: 'Kafeterija Dorćol', qr: 'https://kafeterija.otvori.menu/' }));
    expect(card.tableLabel).toBe('Kafeterija Dorćol');
    expect(card.shortUrl).toBe('kafeterija.otvori.menu');
  });

  it('draws the QR as one path of square modules', () => {
    const { size, d } = qrPath('https://kafeterija.otvori.menu/t/7');
    expect(size).toBeGreaterThanOrEqual(21);
    expect(d).toMatch(/^(M\d+ \d+h1v1h-1z)+$/);
    expect(d.startsWith('M0 0h1v1h-1z')).toBe(true); // the top-left finder pattern
  });
});
