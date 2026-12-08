import qrcode from 'qrcode-generator';
import { getContent } from '@/content';

/**
 * `/print/qr-card/` is public and every query parameter is attacker controlled, so the page only ever uses them as
 * text or as an http(s) image URL — nothing from the URL is interpreted as HTML.
 */

/** Only http(s) images may be loaded onto the brand origin from a query parameter. */
export function safeImageUrl(value: string | null): string | null {
  return value && /^https?:\/\//i.test(value) ? value : null;
}

/** The QR code as one SVG path on a `size`×`size` grid of modules. */
export function qrPath(data: string): { size: number; d: string } {
  const qr = qrcode(0, 'M');
  qr.addData(data);
  qr.make();
  const size = qr.getModuleCount();
  let d = '';
  for (let row = 0; row < size; row++) for (let col = 0; col < size; col++) if (qr.isDark(row, col)) d += `M${col} ${row}h1v1h-1z`;
  return { size, d };
}

export interface CardModel {
  htmlLang: string;
  /** Document title: "<venue> — Sto 7". */
  title: string;
  tableLabel: string;
  tagline: string;
  shortUrl: string;
  note: string;
  printLabel: string;
  logoPlaceholder: string;
  logo: string | null;
  qrImage: string | null;
  /** The URL to encode when no ready image was given. */
  qrData: string;
}

/**
 * Query params: venue (name), logo (image URL), table (number/label), qr (URL to encode) or qrImage (ready image
 * URL), lang (sr|en), url (short link printed under the code; defaults to `qr` without the scheme).
 */
export function cardModel(params: URLSearchParams): CardModel {
  const content = getContent(params.get('lang') === 'en' ? 'en' : 'sr');
  const venue = params.get('venue') ?? '';
  const table = params.get('table') ?? '';
  const qrData = params.get('qr') ?? '';
  const tableLabel = `${content.printCard.table} ${table}`.trim();
  return {
    htmlLang: content.htmlLang,
    title: `${venue ? `${venue} — ` : ''}${tableLabel}`,
    tableLabel: table ? tableLabel : venue,
    tagline: content.tagline,
    shortUrl: params.get('url') ?? qrData.replace(/^https?:\/\//, '').replace(/\/$/, ''),
    note: content.printCard.note,
    printLabel: content.printCard.print,
    logoPlaceholder: content.printCard.logo,
    logo: safeImageUrl(params.get('logo')),
    qrImage: safeImageUrl(params.get('qrImage')),
    qrData,
  };
}
