import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { fontClasses } from '@/lib/fonts';
import '../globals.css';

// The print card stands alone: no header, footer or call-to-action around it, and it is never indexed.
export const metadata: Metadata = {
  title: 'otvori — QR kartica za sto',
  description: 'Print-ready 90×90 mm table card',
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default function PrintLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="sr-Latn" className={fontClasses}>
      <body className="bg-white">{children}</body>
    </html>
  );
}
