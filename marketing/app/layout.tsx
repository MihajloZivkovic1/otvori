import type { Metadata, Viewport } from 'next';
import { Fraunces, Instrument_Sans } from 'next/font/google';
import type { ReactNode } from 'react';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { StickyCta } from '@/components/layout/StickyCta';
import { MotionProvider } from '@/components/ui/MotionProvider';
import { getContent } from '@/content';
import { SITE_URL } from '@/lib/site';
import './globals.css';

// Display: Fraunces (warm serif — reads like a printed menu). Text: Instrument Sans.
// Both carry latin-ext, so š č ć ž đ come from the real font and not a fallback. Only the weight axis is loaded:
// adding Fraunces' SOFT and opsz axes more than doubles the font download (262 KB instead of ~120 KB).
const fraunces = Fraunces({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-fraunces',
  display: 'swap',
});

const instrument = Instrument_Sans({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-instrument',
  display: 'swap',
});

const content = getContent();

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: content.meta.home.title,
  description: content.meta.home.description,
  applicationName: content.meta.siteName,
  alternates: { canonical: '/' },
  formatDetection: { telephone: false },
  openGraph: {
    type: 'website',
    siteName: content.meta.siteName,
    locale: content.ogLocale,
    url: '/',
    title: content.meta.home.title,
    description: content.meta.home.description,
    images: [{ url: '/og.png', width: 1200, height: 630, alt: content.meta.ogAlt }],
  },
  twitter: {
    card: 'summary_large_image',
    title: content.meta.home.title,
    description: content.meta.home.description,
    images: ['/og.png'],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#f6efe3',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang={content.htmlLang} className={`${fraunces.variable} ${instrument.variable}`}>
      <body>
        {/* Without JavaScript nothing would ever "scroll into view": show revealed blocks and drop the phone-size menu cover. */}
        <noscript>
          <style>
            {'[data-reveal]{opacity:1!important;transform:none!important}' +
              '@media not all and (min-width:64rem) and (hover:hover){.menu-cover{display:none}}'}
          </style>
        </noscript>
        <a
          href="#sadrzaj"
          className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:left-4 focus-visible:top-4 focus-visible:z-[100] focus-visible:rounded-lg focus-visible:bg-ink focus-visible:px-4 focus-visible:py-3 focus-visible:text-cream"
        >
          {content.a11y.skipToContent}
        </a>
        <MotionProvider>
          <Header content={content} />
          <main id="sadrzaj" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <Footer content={content} />
          <StickyCta label={content.cta.primary} note={content.cta.note} />
        </MotionProvider>
      </body>
    </html>
  );
}
