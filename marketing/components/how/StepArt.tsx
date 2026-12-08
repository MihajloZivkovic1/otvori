'use client';

import { m, type Variants } from 'framer-motion';
import { ArrowRight, BellRing, Check, Globe } from 'lucide-react';
import { Mark } from '@/components/brand/Mark';
import { QrGlyph } from '@/components/brand/QrGlyph';
import type { StepKey } from '@/content';

const EASE = [0.22, 0.8, 0.26, 1] as const;

/** Each illustration is a little scene that plays once when its card scrolls into view. */
const scene: Variants = { hidden: {}, show: {} };

const at = (delay: number, from: Record<string, number | string>, duration = 0.55): Variants => ({
  hidden: { opacity: 0, ...from },
  show: { opacity: 1, x: 0, y: 0, scale: 1, rotate: 0, transition: { duration, delay, ease: EASE } },
});

const pop = (delay: number): Variants => ({
  hidden: { opacity: 0, scale: 0.5 },
  show: { opacity: 1, scale: 1, transition: { type: 'spring', stiffness: 380, damping: 17, delay } },
});

interface StepArtProps {
  kind: StepKey;
  labels: { table: string; send: string; accept: string; domain: string };
}

export function StepArt({ kind, labels }: StepArtProps) {
  return (
    <m.div
      aria-hidden="true"
      className="relative h-52 select-none overflow-hidden rounded-2xl bg-cream-deep"
      variants={scene}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.55 }}
    >
      {kind === 'scan' ? <Scan labels={labels} /> : null}
      {kind === 'open' ? <Open labels={labels} /> : null}
      {kind === 'order' ? <Order labels={labels} /> : null}
    </m.div>
  );
}

/** 01 — a phone comes up to the code on the table and locks onto it. */
function Scan({ labels }: Pick<StepArtProps, 'labels'>) {
  return (
    <>
      <div className="absolute inset-x-0 bottom-0 h-12 bg-[#dccbae]" />
      <div className="absolute bottom-9 left-[14%] rounded-xl bg-paper p-2.5 shadow-card">
        <QrGlyph className="size-[4.5rem] text-ink" />
        <p className="mt-1 text-center text-[12px] font-semibold text-ink">{labels.table}</p>
      </div>

      <m.div
        className="absolute bottom-5 right-[12%] flex h-40 w-[5.6rem] flex-col items-center justify-center rounded-[1.1rem] border-[3px] border-ink bg-[#2b2520]"
        variants={at(0.15, { x: 70, y: 30, rotate: 14 }, 0.75)}
      >
        <div className="relative">
          <QrGlyph className="size-11 text-cream" />
          <m.span className="absolute -inset-2 rounded-md border-2 border-gold" variants={at(0.85, { scale: 1.5 }, 0.35)} />
          <m.span
            className="absolute inset-x-[-6px] top-0 h-0.5 rounded-full bg-gold"
            variants={{
              hidden: { opacity: 0, y: 0 },
              show: { opacity: [0, 1, 1, 0], y: [0, 44, 0, 44], transition: { duration: 1.5, delay: 0.95, ease: 'easeInOut' } },
            }}
          />
        </div>
        <m.span
          className="absolute -right-3 -top-3 flex size-8 items-center justify-center rounded-full bg-ok text-white shadow-card"
          variants={pop(2.2)}
        >
          <Check className="size-4" strokeWidth={3.2} />
        </m.span>
      </m.div>
    </>
  );
}

/** 02 — the menu opens in the browser: the same split cover as in the hero, then the rows arrive. */
function Open({ labels }: Pick<StepArtProps, 'labels'>) {
  return (
    <div className="absolute left-1/2 top-4 h-[13.5rem] w-[9.25rem] -translate-x-1/2 overflow-hidden rounded-t-[1.4rem] border-[3px] border-b-0 border-ink bg-cream">
      <div className="flex items-center gap-1.5 border-b border-line bg-paper px-2.5 py-1.5">
        <Globe className="size-3 text-muted" strokeWidth={2.2} />
        <span className="truncate text-[11px] font-medium text-ink-soft">{labels.domain}</span>
      </div>

      <div className="relative h-full overflow-hidden">
        <div className="space-y-2.5 px-2.5 pt-3">
          <m.div className="flex items-center gap-2" variants={at(0.75, { y: 12 })}>
            <span className="size-6 rounded-lg bg-green" />
            <span className="h-2.5 w-16 rounded-full bg-ink/80" />
          </m.div>
          <m.div className="flex gap-1" variants={at(0.87, { y: 12 })}>
            <span className="h-4 w-9 rounded-full bg-green" />
            <span className="h-4 w-11 rounded-full border border-line-strong" />
            <span className="h-4 w-9 rounded-full border border-line-strong" />
          </m.div>
          {[0, 1, 2].map((row) => (
            <m.div key={row} className="flex items-center gap-2 border-t border-line pt-2" variants={at(1 + row * 0.12, { y: 12 })}>
              <div className="flex-1 space-y-1.5">
                <span className="block h-2 w-[70%] rounded-full bg-ink/75" />
                <span className="block h-1.5 w-[90%] rounded-full bg-line-strong" />
                <span className="block h-2 w-8 rounded-full bg-terra" />
              </div>
              <span className="size-8 rounded-lg bg-terra-soft" />
            </m.div>
          ))}
        </div>

        {/* the cover, splitting */}
        <m.div
          className="absolute inset-x-0 top-0 flex h-1/2 items-end justify-center bg-green-deep pb-1"
          variants={{ hidden: { y: 0 }, show: { y: '-102%', transition: { duration: 0.75, delay: 0.3, ease: EASE } } }}
        >
          <Mark size={22} className="translate-y-1/2 text-gold" />
        </m.div>
        <m.div
          className="absolute inset-x-0 bottom-0 h-1/2 bg-green-deep"
          variants={{ hidden: { y: 0 }, show: { y: '102%', transition: { duration: 0.75, delay: 0.3, ease: EASE } } }}
        />
      </div>
    </div>
  );
}

/** 03 — "send" on the guest's side, a ticket with the table number on the waiter's. */
function Order({ labels }: Pick<StepArtProps, 'labels'>) {
  return (
    <>
      <m.div
        className="absolute left-[7%] top-[56%] flex items-center gap-1 rounded-xl bg-terra px-3 py-2 text-[12px] font-bold text-white shadow-card"
        variants={{
          hidden: { opacity: 0, y: 14, scale: 1 },
          show: {
            opacity: 1,
            y: 0,
            scale: [1, 1, 0.92, 1],
            transition: { duration: 1, delay: 0.1, times: [0, 0.5, 0.75, 1], ease: 'easeOut' },
          },
        }}
      >
        {labels.send}
        <ArrowRight className="size-3.5" strokeWidth={2.8} />
      </m.div>

      <svg className="absolute inset-0 size-full" viewBox="0 0 320 208" fill="none" preserveAspectRatio="none">
        {/* The dotted arc is revealed through a mask, so it stays dotted while it "travels". */}
        <mask id="order-arc-mask" maskUnits="userSpaceOnUse">
          <m.path
            d="M96 112C120 44 176 30 214 62"
            stroke="#fff"
            strokeWidth="8"
            strokeLinecap="round"
            variants={{
              hidden: { pathLength: 0 },
              show: { pathLength: 1, transition: { duration: 0.7, delay: 0.95, ease: 'easeInOut' } },
            }}
          />
        </mask>
        <path
          d="M96 112C120 44 176 30 214 62"
          stroke="var(--color-terra)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray="0.5 8"
          mask="url(#order-arc-mask)"
        />
      </svg>

      <m.div className="absolute right-[7%] top-5 w-[8.6rem]" variants={pop(1.55)}>
        <div className="ticket-edge rounded-t-xl bg-paper px-3 pb-4 pt-2.5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-terra-soft px-2 py-0.5 text-[12px] font-bold text-terra-ink">{labels.table}</span>
            <m.span
              className="text-terra-ink"
              variants={{
                hidden: { rotate: 0 },
                show: { rotate: [0, -18, 16, -12, 8, 0], transition: { duration: 0.7, delay: 1.85 } },
              }}
            >
              <BellRing className="size-4" strokeWidth={2.2} />
            </m.span>
          </div>
          <span className="mt-2.5 block h-2 w-[80%] rounded-full bg-ink/75" />
          <span className="mt-1.5 block h-2 w-[60%] rounded-full bg-ink/75" />
          <span className="mt-1.5 block h-1.5 w-[45%] rounded-full bg-line-strong" />
          <span className="mt-3 flex items-center justify-center rounded-lg bg-green py-1.5 text-[12px] font-semibold text-cream">
            {labels.accept}
          </span>
        </div>
      </m.div>
    </>
  );
}
