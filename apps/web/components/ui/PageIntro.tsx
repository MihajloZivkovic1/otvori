import type { ReactNode } from 'react';

/** The top of a sub-page: eyebrow, h1 and a lead paragraph, clear of the fixed header. Painted without animation. */
export function PageIntro({ eyebrow, title, sub, children }: { eyebrow: string; title: string; sub: string; children?: ReactNode }) {
  return (
    <div className="container-page pb-12 pt-[calc(var(--header-h)+3rem)] lg:pb-16 lg:pt-[calc(var(--header-h)+5rem)]">
      <div className="max-w-3xl">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-5 text-[clamp(2.125rem,1.2rem+4.4vw,4.25rem)] leading-[1.04] tracking-[-0.028em]">{title}</h1>
        <p className="lead mt-6 max-w-2xl">{sub}</p>
        {children}
      </div>
    </div>
  );
}
