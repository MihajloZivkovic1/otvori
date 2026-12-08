import { Check } from 'lucide-react';
import { cn } from '@/lib/cn';

/** "1 Add → 2 Send → 3 Accept". Each step ticks itself off as the visitor does it. */
export function DemoHints({ hints, done }: { hints: readonly string[]; done?: readonly boolean[] }) {
  const current = done ? done.findIndex((value) => !value) : 0;
  return (
    <ol className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:gap-x-3">
      {hints.map((hint, index) => {
        const isDone = done?.[index] ?? false;
        const isCurrent = index === current;
        return (
          <li
            key={hint}
            className={cn(
              'flex items-center gap-2.5 rounded-full border py-1.5 pl-1.5 pr-4 text-[0.9375rem] font-medium transition-colors duration-300',
              isDone && 'border-transparent bg-white/10 text-on-green',
              !isDone && isCurrent && 'border-gold/70 text-on-green',
              !isDone && !isCurrent && 'border-white/15 text-on-green-muted',
            )}
          >
            <span
              className={cn(
                'flex size-7 shrink-0 items-center justify-center rounded-full text-[13px] font-bold transition-colors duration-300',
                isDone ? 'bg-gold text-green-deep' : isCurrent ? 'bg-on-green text-green-deep' : 'bg-white/10 text-on-green-muted',
              )}
            >
              {isDone ? <Check className="size-4" strokeWidth={3} aria-hidden="true" /> : index + 1}
            </span>
            {hint}
          </li>
        );
      })}
    </ol>
  );
}
