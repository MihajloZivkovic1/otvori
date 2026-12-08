import { ArrowRight, ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

type Variant = 'primary' | 'outline' | 'cream' | 'ghost-dark';
type Size = 'sm' | 'md' | 'lg';

interface ButtonLinkProps {
  href: string;
  children: ReactNode;
  variant?: Variant;
  size?: Size;
  /** Adds an arrow that nudges on hover. */
  arrow?: boolean;
  className?: string;
  /** Spoken after the label for links that leave the site. */
  externalHint?: string;
  'data-cta'?: string;
}

const isExternal = (href: string) => /^(https?:|mailto:|tel:)/.test(href);

/** A link that looks like a button. Internal hrefs use the Next router, external ones a plain anchor. */
export function ButtonLink({ href, children, variant = 'primary', size = 'md', arrow, className, externalHint, ...rest }: ButtonLinkProps) {
  const classes = cn('btn', `btn-${variant}`, size === 'lg' && 'btn-lg', size === 'sm' && 'btn-sm', className);
  const content = (
    <>
      <span>{children}</span>
      {arrow ? <ArrowRight className="btn-arrow size-[1.1em] shrink-0" aria-hidden="true" strokeWidth={2.4} /> : null}
    </>
  );
  if (isExternal(href)) {
    return (
      <a href={href} className={classes} {...rest}>
        {content}
        {externalHint ? <span className="sr-only"> ({externalHint})</span> : null}
      </a>
    );
  }
  return (
    <Link href={href} className={classes} {...rest}>
      {content}
    </Link>
  );
}

/** The weaker, secondary action: an underlined text link with an arrow. */
export function ArrowLink({ href, children, className, external }: { href: string; children: ReactNode; className?: string; external?: boolean }) {
  const Icon = external ? ArrowUpRight : ArrowRight;
  const inner = (
    <>
      <span>{children}</span>
      <Icon className="size-[1.05em] shrink-0" aria-hidden="true" strokeWidth={2.4} />
    </>
  );
  if (isExternal(href)) {
    return (
      <a href={href} className={cn('link-arrow', className)}>
        {inner}
      </a>
    );
  }
  return (
    <Link href={href} className={cn('link-arrow', className)}>
      {inner}
    </Link>
  );
}
