'use client';

import { ArrowRight } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/cn';
import { links } from '@/lib/site';
import { useHeroPassed } from '@/lib/useHeroPassed';

/**
 * Phones only: a bar with the one primary action, pinned to the bottom once the hero's own button has scrolled away.
 * It steps aside whenever a section with its own trial button (pricing cards, the closing call-to-action) or the
 * footer is on screen — never two primary buttons at once — and on the contact page (`hideOn`), where the form is
 * the action.
 */
export function StickyCta({ label, note, hideOn }: { label: string; note: string; hideOn: string }) {
  const pathname = usePathname();
  const heroPassed = useHeroPassed();
  const [endVisible, setEndVisible] = useState(false);

  useEffect(() => {
    const targets = Array.from(document.querySelectorAll('[data-final-cta], [data-own-cta], footer'));
    if (targets.length === 0) return;
    const visible = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => (entry.isIntersecting ? visible.add(entry.target) : visible.delete(entry.target)));
      setEndVisible(visible.size > 0);
    });
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [pathname]);

  const shown = heroPassed && !endVisible && !pathname.startsWith(hideOn.replace(/\/$/, ''));

  return (
    <div
      data-sticky-cta=""
      inert={!shown}
      className={cn(
        'fixed inset-x-0 bottom-0 z-40 border-t border-line bg-cream/95 px-4 pt-2.5 backdrop-blur-md transition-transform duration-300 ease-out md:hidden',
        'pb-[max(0.625rem,env(safe-area-inset-bottom))]',
        shown ? 'translate-y-0' : 'translate-y-full',
      )}
    >
      <a href={links.register} data-cta="sticky" className="btn btn-primary w-full">
        <span>{label}</span>
        <ArrowRight className="btn-arrow size-[1.1em] shrink-0" strokeWidth={2.4} aria-hidden="true" />
      </a>
      <p className="mt-1 text-center text-[0.75rem] text-muted">{note}</p>
    </div>
  );
}
