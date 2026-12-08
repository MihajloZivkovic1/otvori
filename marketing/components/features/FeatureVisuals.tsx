'use client';

import { AnimatePresence, m, useInView } from 'framer-motion';
import { BellRing, Check, Flame, Leaf, ReceiptText, Sparkles } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { AnimatedNumber } from '@/components/ui/AnimatedNumber';
import type { DemoUi, SiteContent } from '@/content';
import { cn } from '@/lib/cn';

type Visuals = SiteContent['features']['visuals'];
const EASE = [0.22, 0.8, 0.26, 1] as const;

/** The waiter's side: a ticket with the table, the lines and the guest's note. */
export function OrderVisual({ v }: { v: Visuals['order'] }) {
  return (
    <div aria-hidden="true" className="relative mx-auto h-[19rem] w-full max-w-[21rem] select-none">
      <div className="ticket-edge absolute inset-x-6 top-0 h-56 rotate-[5deg] rounded-t-2xl bg-cream/25" />
      <m.div
        className="absolute inset-x-0 top-5"
        initial={{ opacity: 0, y: 36, rotate: -6 }}
        whileInView={{ opacity: 1, y: 0, rotate: -2 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ type: 'spring', stiffness: 170, damping: 16, delay: 0.15 }}
      >
        <div className="ticket-edge rounded-t-2xl bg-paper px-5 pb-7 pt-4 text-ink shadow-lift">
          <div className="flex items-center justify-between gap-2">
            <p className="font-display text-2xl leading-none">{v.table}</p>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-terra-soft px-2.5 py-1 text-[13px] font-bold text-terra-ink">
              <span className="size-1.5 rounded-full bg-terra motion-safe:animate-[soft-pulse_1.6s_ease-in-out_infinite]" />
              {v.status}
            </span>
          </div>
          <p className="mt-1 text-[13px] text-muted">#142 · {v.time}</p>
          <ul className="mt-3 space-y-1.5 border-y border-dashed border-line-strong py-3 text-[15px] font-medium">
            {v.lines.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <p className="mt-2.5 text-[14px] italic text-ink-soft">{v.note}</p>
          <div className="mt-4 grid grid-cols-[1fr_auto] gap-2">
            <span className="flex h-11 items-center justify-center gap-2 rounded-xl bg-green text-[15px] font-semibold text-cream">
              <Check className="size-4" strokeWidth={3} />
              {v.accept}
            </span>
            <span className="flex h-11 items-center justify-center rounded-xl border border-line-strong px-4 text-[15px] font-semibold text-ink-soft">
              {v.reject}
            </span>
          </div>
        </div>
      </m.div>
    </div>
  );
}

/** The two buttons at the bottom of the guest's menu. They work: press one and the confirmation appears. */
export function CallVisual({ v }: { v: Visuals['call'] }) {
  const [notified, setNotified] = useState(false);

  useEffect(() => {
    if (!notified) return;
    const id = window.setTimeout(() => setNotified(false), 3200);
    return () => window.clearTimeout(id);
  }, [notified]);

  return (
    <div className="relative rounded-2xl bg-cream-deep p-4 pt-12">
      <div aria-live="polite" className="absolute inset-x-4 top-3 flex h-7 justify-center">
        <AnimatePresence>
          {notified ? (
            <m.p
              key="chip"
              className="inline-flex items-center gap-1.5 rounded-full bg-ok-soft px-3 text-[13px] font-semibold text-ok"
              initial={{ opacity: 0, y: 8, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.3, ease: EASE }}
            >
              <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
              {v.notified}
            </m.p>
          ) : null}
        </AnimatePresence>
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => setNotified(true)}
          className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-paper px-2 text-[14px] font-semibold text-ink shadow-card transition-transform active:scale-95"
        >
          <BellRing className="size-4 shrink-0 text-terra-ink" strokeWidth={2.2} aria-hidden="true" />
          {v.call}
        </button>
        <button
          type="button"
          onClick={() => setNotified(true)}
          className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-paper px-2 text-[14px] font-semibold text-ink shadow-card transition-transform active:scale-95"
        >
          <ReceiptText className="size-4 shrink-0 text-terra-ink" strokeWidth={2.2} aria-hidden="true" />
          {v.bill}
        </button>
      </div>
    </div>
  );
}

/** A price that changes in front of you, and the "Nema danas" switch. */
export function PriceVisual({ v }: { v: Visuals['price'] }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.7 });
  const [price, setPrice] = useState(v.from);
  const [published, setPublished] = useState(false);

  useEffect(() => {
    if (!inView) return;
    const first = window.setTimeout(() => setPrice(v.to), 700);
    const second = window.setTimeout(() => setPublished(true), 1600);
    return () => {
      window.clearTimeout(first);
      window.clearTimeout(second);
    };
  }, [inView, v.to]);

  return (
    <div ref={ref} aria-hidden="true" className="select-none space-y-2.5 rounded-2xl bg-cream-deep p-4">
      <div className="rounded-xl bg-paper px-3.5 py-3 shadow-card">
        <div className="flex items-center gap-2.5">
          <span className="whitespace-nowrap font-display text-[17px] text-ink">{v.item}</span>
          <span className="leader" />
          <span className="whitespace-nowrap rounded-lg border border-line-strong px-2.5 py-1 text-[15px] font-bold text-ink">
            <AnimatedNumber value={price} duration={0.8} /> RSD
          </span>
        </div>
        <div className="mt-2.5 flex justify-end">
          <span
            className={cn(
              'flex h-8 items-center gap-1 rounded-lg px-3 text-[13px] font-bold transition-colors duration-300',
              published ? 'bg-ok-soft text-ok' : 'bg-terra text-white',
            )}
          >
            {published ? <Check className="size-3.5" strokeWidth={3} /> : null}
            {v.publish}
          </span>
        </div>
      </div>
      <div className="flex items-center justify-between gap-3 rounded-xl bg-paper px-3.5 py-3 shadow-card">
        <div className="leading-tight">
          <p className="text-[14px] font-semibold text-ink">{v.soldOut}</p>
          <p className="text-[12px] text-muted">{v.back}</p>
        </div>
        <span className="relative h-6 w-11 rounded-full bg-terra">
          <span className="absolute right-0.5 top-0.5 size-5 rounded-full bg-white shadow" />
        </span>
      </div>
    </div>
  );
}

/** Allergen chips and tags as they appear next to a dish. */
export function AllergenVisual({ ui }: { ui: DemoUi }) {
  const chips: Array<[string, string]> = [
    ['G', ui.allergens.G],
    ['M', ui.allergens.M],
    ['E', ui.allergens.E],
  ];
  return (
    <div aria-hidden="true" className="flex select-none flex-wrap gap-1.5">
      {chips.map(([code, label]) => (
        <span key={code} className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-paper py-1 pl-1 pr-2.5 text-[13px] font-medium text-ink-soft">
          <span className="flex size-5 items-center justify-center rounded-full bg-ink text-[11px] font-bold text-cream">{code}</span>
          {label}
        </span>
      ))}
      <span className="inline-flex items-center gap-1 rounded-full bg-ok-soft px-2.5 py-1 text-[13px] font-semibold text-ok">
        <Leaf className="size-3.5" strokeWidth={2.4} />
        {ui.tags.vegan}
      </span>
      <span className="inline-flex items-center gap-1 rounded-full bg-terra-soft px-2.5 py-1 text-[13px] font-semibold text-terra-ink">
        <Flame className="size-3.5" strokeWidth={2.4} />
        {ui.tags.spicy}
      </span>
      <span className="inline-flex items-center gap-1 rounded-full bg-[#f3e2b3] px-2.5 py-1 text-[13px] font-semibold text-[#6b4e0c]">
        <Sparkles className="size-3.5" strokeWidth={2.4} />
        {ui.tags.new}
      </span>
    </div>
  );
}

/** Scans per table: bars that grow when the card comes into view. */
export function StatsVisual({ v }: { v: Visuals['stats'] }) {
  const max = Math.max(...v.tables.map((table) => table.value));
  return (
    <div aria-hidden="true" className="select-none">
      <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-muted">{v.caption}</p>
      <div className="mt-2 flex h-24 items-end gap-2">
        {v.tables.map((table, index) => (
          <div key={table.label} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
            <span className="text-[12px] font-bold text-ink">{table.value}</span>
            <m.span
              className={cn('w-full origin-bottom rounded-t-md', table.value === max ? 'bg-terra' : 'bg-line-strong')}
              style={{ height: `${Math.round((table.value / max) * 62)}%` }}
              initial={{ scaleY: 0 }}
              whileInView={{ scaleY: 1 }}
              viewport={{ once: true, amount: 0.8 }}
              transition={{ duration: 0.7, delay: 0.1 + index * 0.08, ease: EASE }}
            />
          </div>
        ))}
      </div>
      <div className="mt-1.5 flex gap-2 border-t border-line pt-1.5">
        {v.tables.map((table) => (
          <span key={table.label} className="flex-1 truncate text-center text-[11px] font-medium text-muted">
            {table.label}
          </span>
        ))}
      </div>
    </div>
  );
}

/** A working SR / EN switch: the same dish, the other language. */
export function LanguageVisual({ v, label }: { v: Visuals['languages']; label: string }) {
  const [alt, setAlt] = useState(false);
  return (
    <div className="flex flex-col items-start gap-3">
      <div role="group" aria-label={label} className="inline-flex rounded-xl bg-cream-deep p-1">
        {[v.primary, v.alt].map((name, index) => {
          const active = alt === (index === 1);
          return (
            <button
              key={name}
              type="button"
              aria-pressed={active}
              onClick={() => setAlt(index === 1)}
              className={cn(
                'min-h-11 min-w-14 rounded-lg px-3 text-[14px] font-bold transition-colors',
                active ? 'bg-paper text-ink shadow-card' : 'text-muted hover:text-ink',
              )}
            >
              {name}
            </button>
          );
        })}
      </div>
      <div className="relative h-8 w-full overflow-hidden" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <m.p
            key={alt ? 'alt' : 'primary'}
            className="absolute inset-0 font-display text-2xl leading-8 text-ink"
            initial={{ y: 18, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -18, opacity: 0 }}
            transition={{ duration: 0.25, ease: EASE }}
          >
            {alt ? v.sampleAlt : v.samplePrimary}
          </m.p>
        </AnimatePresence>
      </div>
    </div>
  );
}

const BRAND_COLOURS = [
  { name: 'zelena', value: '#1f3a2e' },
  { name: 'terakota', value: '#a94a24' },
  { name: 'šljiva', value: '#7a3e48' },
  { name: 'teget', value: '#23395b' },
] as const;

/** Pick a colour and the little menu header takes it — that is all "branding" means. */
export function BrandingVisual({ v, initial, label }: { v: Visuals['branding']; initial: string; label: string }) {
  const [colour, setColour] = useState<string>(BRAND_COLOURS[0].value);
  return (
    <div>
      <div className="flex items-center gap-2.5 rounded-xl bg-cream-deep p-2.5">
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-lg font-display text-lg text-white transition-colors duration-300"
          style={{ backgroundColor: colour }}
        >
          {initial}
        </span>
        <div className="min-w-0">
          <p className="truncate font-display text-[17px] leading-tight text-ink">{v.sample}</p>
          <span aria-hidden="true" className="mt-1 block h-1.5 w-16 rounded-full transition-colors duration-300" style={{ backgroundColor: colour }} />
        </div>
      </div>
      <div role="group" aria-label={label} className="-ml-1.5 mt-1 flex">
        {BRAND_COLOURS.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-label={option.name}
            aria-pressed={colour === option.value}
            onClick={() => setColour(option.value)}
            className="flex size-11 items-center justify-center rounded-full"
          >
            <span
              className={cn('size-7 rounded-full ring-offset-2 ring-offset-paper transition-shadow', colour === option.value && 'ring-2 ring-ink')}
              style={{ backgroundColor: option.value }}
            />
          </button>
        ))}
      </div>
    </div>
  );
}
