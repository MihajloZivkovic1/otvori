import type { ReactNode } from 'react';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { StickyCta } from '@/components/layout/StickyCta';
import { MotionProvider } from '@/components/ui/MotionProvider';
import type { SiteContent } from '@/content';
import { fontClasses } from '@/lib/fonts';
import { analytics } from '@/lib/site';

/**
 * The whole document around a page: <html lang>, fonts, skip link, header, footer and the phone call-to-action bar.
 * Each language has its own root layout (app/(sr)/layout.tsx, app/en/layout.tsx) because <html lang> differs; both
 * render this, and so does the 404 page.
 */
export function SiteShell({ content, children }: { content: SiteContent; children: ReactNode }) {
  return (
    <html lang={content.htmlLang} className={fontClasses}>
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
          <StickyCta label={content.cta.primary} note={content.cta.note} hideOn={content.routes.contact} />
        </MotionProvider>
        {/* Cookieless analytics (Plausible-style), only when the build was given both values. */}
        {analytics.src && analytics.domain ? <script defer data-domain={analytics.domain} src={analytics.src} /> : null}
      </body>
    </html>
  );
}
