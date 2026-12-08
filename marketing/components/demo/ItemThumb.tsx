import { Coffee, Egg, Flame, GlassWater } from 'lucide-react';
import type { DemoIcon } from '@/content';
import { cn } from '@/lib/cn';

const ICONS = { coffee: Coffee, egg: Egg, flame: Flame, glass: GlassWater } as const;

const TONES: Record<DemoIcon, string> = {
  coffee: 'bg-[#e9d5c1] text-[#6f4326]',
  egg: 'bg-[#f3e2b3] text-[#7a5a12]',
  flame: 'bg-terra-soft text-terra-ink',
  glass: 'bg-sage text-green-mid',
};

/** The little coloured tile that stands in for a dish photo. */
export function ItemThumb({ icon, className }: { icon: DemoIcon; className?: string }) {
  const Icon = ICONS[icon];
  return (
    <span aria-hidden="true" className={cn('flex shrink-0 items-center justify-center rounded-xl', TONES[icon], className)}>
      <Icon className="size-[42%]" strokeWidth={1.8} />
    </span>
  );
}
