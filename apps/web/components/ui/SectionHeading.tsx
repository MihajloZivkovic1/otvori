import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Reveal } from './Reveal';

interface SectionHeadingProps {
  eyebrow: string;
  title: ReactNode;
  sub?: ReactNode;
  id?: string;
  align?: 'left' | 'center';
  /** h1 on the standalone pages, h2 inside the landing page. */
  level?: 1 | 2;
  className?: string;
}

export function SectionHeading({ eyebrow, title, sub, id, align = 'left', level = 2, className }: SectionHeadingProps) {
  const Heading = level === 1 ? 'h1' : 'h2';
  return (
    <Reveal className={cn('max-w-3xl', align === 'center' && 'mx-auto text-center', className)}>
      <p className="eyebrow">{eyebrow}</p>
      <Heading id={id} className="h-section mt-4">
        {title}
      </Heading>
      {sub ? <p className={cn('lead mt-5 max-w-2xl', align === 'center' && 'mx-auto')}>{sub}</p> : null}
    </Reveal>
  );
}
