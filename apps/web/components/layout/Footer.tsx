import Link from 'next/link';
import { Wordmark } from '@/components/brand/Wordmark';
import type { SiteContent } from '@/content';
import { links } from '@/lib/site';

type FooterContent = Pick<SiteContent, 'footer' | 'a11y' | 'taglineParts' | 'routes' | 'langSwitch'>;

const isExternal = (href: string) => /^(https?:|mailto:)/.test(href);

export function Footer({ content }: { content: FooterContent }) {
  const { footer, a11y, taglineParts, routes, langSwitch } = content;
  return (
    <footer className="on-dark bg-green-deep text-on-green">
      <div className="container-page pb-28 pt-16 md:pb-12 lg:pt-20">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr_1fr_1.1fr] lg:gap-10">
          <div>
            <Link href={routes.home} aria-label={a11y.home} className="inline-flex min-h-11 items-center rounded-lg text-on-green">
              <Wordmark height={22} />
            </Link>
            <p className="mt-4 max-w-sm text-[0.9375rem] leading-relaxed text-on-green-muted">{footer.description}</p>
          </div>

          <nav aria-label={a11y.footerNav} className="contents">
            {footer.columns.map((column) => (
              <div key={column.title}>
                <h2 className="font-sans text-[0.8125rem] font-semibold uppercase tracking-[0.14em] text-on-green-muted">
                  {column.title}
                </h2>
                <ul className="mt-3">
                  {column.links.map((link) => (
                    <li key={link.href}>
                      {isExternal(link.href) ? (
                        <a href={link.href} className="flex min-h-11 items-center text-on-green underline-offset-4 hover:underline">
                          {link.label}
                        </a>
                      ) : (
                        <Link href={link.href} className="flex min-h-11 items-center text-on-green underline-offset-4 hover:underline">
                          {link.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>

          <div>
            <h2 className="font-sans text-[0.8125rem] font-semibold uppercase tracking-[0.14em] text-on-green-muted">
              {footer.contactTitle}
            </h2>
            <a
              href={`mailto:${links.email}`}
              className="mt-3 flex min-h-11 items-center font-display text-xl text-on-green underline decoration-gold/60 decoration-2 underline-offset-[6px] hover:decoration-gold"
            >
              {links.email}
            </a>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-on-green/15 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-display text-lg text-on-green">
            {taglineParts.map((part, index) => (
              <span key={part} className={index === 1 ? 'text-gold' : undefined}>
                {part}{' '}
              </span>
            ))}
          </p>
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-on-green-muted">
            <a
              href={langSwitch.href}
              hrefLang={langSwitch.hrefLang}
              lang={langSwitch.hrefLang}
              className="inline-flex min-h-11 min-w-11 items-center text-on-green underline-offset-4 hover:underline"
            >
              {langSwitch.name}
            </a>
            <span>{footer.copyright}</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
