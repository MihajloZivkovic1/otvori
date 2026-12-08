import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

/**
 * A phone drawn with CSS (no image). The aspect ratio fixes its height from its width, so the space is reserved
 * before anything inside it loads or animates.
 */
export function PhoneFrame({ children, className, screenClassName }: { children: ReactNode; className?: string; screenClassName?: string }) {
  return (
    <div className={cn('relative rounded-[2.6rem] bg-ink p-[9px] shadow-lift', className)}>
      <div className={cn('relative aspect-[9/19] overflow-hidden rounded-[2.05rem] bg-cream', screenClassName)}>
        {children}
      </div>
      {/* speaker slot */}
      <span aria-hidden="true" className="absolute left-1/2 top-[17px] h-[5px] w-14 -translate-x-1/2 rounded-full bg-ink/85" />
    </div>
  );
}
