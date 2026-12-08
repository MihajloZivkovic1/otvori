'use client';

import { Menu, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Wordmark } from '@/components/brand/Wordmark';
import { ButtonLink } from '@/components/ui/ButtonLink';
import type { SiteContent } from '@/content';
import { cn } from '@/lib/cn';
import { links } from '@/lib/site';
import { useHeroPassed } from '@/lib/useHeroPassed';

type HeaderContent = Pick<SiteContent, 'nav' | 'a11y' | 'cta' | 'routes' | 'langSwitch'>;

export function Header({ content }: { content: HeaderContent }) {
  const { nav, a11y, cta, routes, langSwitch } = content;
  const pathname = usePathname();
  const heroPassed = useHeroPassed();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // While the phone menu is open: no page scroll behind it, the rest of the page is inert, Escape closes it.
  useEffect(() => {
    if (!open) return;
    const rest = Array.from(document.querySelectorAll<HTMLElement>('main, footer, [data-sticky-cta]'));
    rest.forEach((el) => el.setAttribute('inert', ''));
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panelRef.current?.querySelector<HTMLElement>('a')?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    const onResize = () => {
      if (window.innerWidth >= 1024) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => {
      rest.forEach((el) => el.removeAttribute('inert'));
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
    };
  }, [open]);

  const close = () => setOpen(false);
  const solid = scrolled || open;

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,border-color] duration-300',
        solid ? 'border-b border-line bg-cream/90 backdrop-blur-md' : 'border-b border-transparent bg-transparent',
      )}
    >
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link
          href={routes.home}
          aria-label={a11y.home}
          aria-current={pathname === routes.home ? 'page' : undefined}
          className="-ml-1 flex min-h-11 items-center rounded-lg px-1 text-ink"
          onClick={close}
        >
          <Wordmark height={19} />
        </Link>

        <nav aria-label={a11y.mainNav} className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {nav.links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="group relative flex min-h-11 items-center rounded-lg px-3.5 text-[0.9375rem] font-medium text-ink-soft transition-colors hover:text-ink"
                >
                  {link.label}
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-3.5 bottom-2 h-0.5 origin-left scale-x-0 rounded-full bg-terra transition-transform duration-300 ease-out group-hover:scale-x-100"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1 sm:gap-2">
          {/* A plain link: the other language is its own page (and its own <html lang>), so this is a full load. */}
          <a
            href={langSwitch.href}
            hrefLang={langSwitch.hrefLang}
            lang={langSwitch.hrefLang}
            aria-label={`${langSwitch.label}: ${langSwitch.name}`}
            className="hidden min-h-11 min-w-11 items-center justify-center rounded-lg px-2 text-[0.8125rem] font-semibold tracking-wider text-muted transition-colors hover:text-ink sm:flex"
          >
            {langSwitch.short}
          </a>
          <a
            href={links.signIn}
            className="hidden min-h-11 items-center rounded-lg px-3.5 text-[0.9375rem] font-medium text-ink-soft transition-colors hover:text-ink sm:flex"
          >
            {nav.signIn}
          </a>
          {/* Outline while the hero's own button is on screen, solid terracotta once it has scrolled away. */}
          <ButtonLink
            href={links.register}
            size="sm"
            variant={heroPassed ? 'primary' : 'outline'}
            className="hidden md:inline-flex"
            data-cta="header"
          >
            {nav.cta}
          </ButtonLink>
          <button
            ref={toggleRef}
            type="button"
            className="-mr-2 flex size-11 items-center justify-center rounded-lg text-ink lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? a11y.closeMenu : a11y.openMenu}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X aria-hidden="true" className="size-6" /> : <Menu aria-hidden="true" className="size-6" />}
          </button>
        </div>
      </div>

      <div
        id="mobile-nav"
        ref={panelRef}
        hidden={!open}
        className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-line bg-cream lg:hidden"
      >
        <nav aria-label={a11y.mainNav} className="container-page pb-8 pt-2">
          <ul>
            {nav.links.map((link) => (
              <li key={link.href} className="border-b border-line">
                <Link href={link.href} onClick={close} className="flex min-h-14 items-center font-display text-2xl text-ink">
                  {link.label}
                </Link>
              </li>
            ))}
            <li className="border-b border-line">
              <a href={links.signIn} className="flex min-h-14 items-center font-display text-2xl text-ink">
                {nav.signIn}
              </a>
            </li>
            <li className="border-b border-line">
              <a
                href={langSwitch.href}
                hrefLang={langSwitch.hrefLang}
                lang={langSwitch.hrefLang}
                className="flex min-h-14 items-center text-base font-medium text-ink-soft"
              >
                {langSwitch.name}
              </a>
            </li>
          </ul>
          <ButtonLink href={links.register} size="lg" arrow className="mt-6 w-full" data-cta="mobile-nav">
            {cta.primary}
          </ButtonLink>
          <p className="mt-3 text-center text-sm text-muted">{cta.note}</p>
        </nav>
      </div>
    </header>
  );
}
