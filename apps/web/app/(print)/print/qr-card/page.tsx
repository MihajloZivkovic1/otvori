import { QrCard } from '@/components/print/QrCard';

/**
 * Print-ready 90×90 mm table card (@page 90mm 90mm, no margins): wordmark, venue logo slot, big QR, table number,
 * the tagline and the short link. Filled in the browser from the query string — see `lib/qr-card.ts`.
 * Example: /print/qr-card/?venue=Kafeterija%20Dor%C4%87ol&table=7&qr=https://kafeterija.otvori.menu/t/7
 */
export default function QrCardPage() {
  return <QrCard />;
}
