import type { Metadata, Viewport } from 'next';
import { SiteShell } from '@/components/layout/SiteShell';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { getContent } from '@/content';
import './globals.css';

// The one 404 page for every unmatched URL (exported as 404.html, which Caddy serves on a miss). It renders
// outside the root layouts, so it brings the stylesheet and the document shell itself.
const content = getContent();

export const metadata: Metadata = {
  title: `${content.pages.notFound.title} — ${content.meta.siteName}`,
  robots: { index: false },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#f6efe3' };

export default function GlobalNotFound() {
  const { notFound } = content.pages;
  return (
    <SiteShell content={content}>
      <div className="container-page flex min-h-[80dvh] flex-col items-start justify-center pb-20 pt-[calc(var(--header-h)+3rem)]">
        <p className="font-display text-[5rem] leading-none text-terra/80">404</p>
        <h1 className="mt-4 text-[clamp(2rem,1.3rem+3.2vw,3.5rem)]">{notFound.title}</h1>
        <p className="lead mt-4 max-w-xl">{notFound.text}</p>
        <ButtonLink href={content.routes.home} variant="outline" size="lg" arrow className="mt-8">
          {notFound.back}
        </ButtonLink>
      </div>
    </SiteShell>
  );
}
