'use client';

import { AnimatePresence, m, useReducedMotion } from 'framer-motion';
import { ArrowRight, BellRing, Check, Plus, RotateCcw } from 'lucide-react';
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { QrGlyph } from '@/components/brand/QrGlyph';
import { ItemThumb } from '@/components/demo/ItemThumb';
import { PhoneFrame } from '@/components/ui/PhoneFrame';
import type { DemoMenu, SiteContent } from '@/content';
import { cn } from '@/lib/cn';
import { pluralForm } from '@/lib/plural';
import { formatRsd } from '@/lib/site';

type Stage = 0 | 1 | 2 | 3;

interface HeroStoryProps {
  menu: DemoMenu;
  story: SiteContent['hero']['story'];
  /** The closed menu that opens over the phone on first paint (server-rendered, animated in CSS). */
  cover?: ReactNode;
}

/** When each beat of the story starts, in ms after "play". `first` leaves room for the cover to open. */
const TIMELINE = {
  first: { open: 2300, add: 3900, tapOne: 4350, tapTwo: 5000, sent: 6500 },
  replay: { open: 1300, add: 2700, tapOne: 3150, tapTwo: 3800, sent: 5300 },
} as const;

const EASE = [0.22, 0.8, 0.26, 1] as const;

/**
 * The story inside the hero phone: scan the code → the menu opens → two items go into the cart → "order sent".
 * It plays once (about six seconds) and then rests; the dots under the phone jump to any beat or play it again.
 * With reduced motion it does not play at all and shows the menu with a filled cart.
 */
export function HeroStory({ menu, story, cover }: HeroStoryProps) {
  const reduced = useReducedMotion();
  const [stage, setStage] = useState<Stage>(0);
  const [added, setAdded] = useState(0);
  const [finished, setFinished] = useState(false);
  // On phones the hero phone starts below the fold: the cover opens and the story plays when it scrolls into view.
  const [inView, setInView] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);

  const ui = menu.ui.primary;
  const category = menu.categories[0];
  const items = category?.items.slice(0, 4) ?? [];
  const picked = items.slice(0, 2);
  const total = picked.slice(0, added).reduce((sum, item) => sum + item.price, 0);

  const clearTimers = useCallback(() => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
  }, []);

  const play = useCallback(
    (timeline: (typeof TIMELINE)[keyof typeof TIMELINE]) => {
      clearTimers();
      setFinished(false);
      setStage(0);
      setAdded(0);
      const at = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));
      at(timeline.open, () => setStage(1));
      at(timeline.add, () => setStage(2));
      at(timeline.tapOne, () => setAdded(1));
      at(timeline.tapTwo, () => setAdded(2));
      at(timeline.sent, () => {
        setStage(3);
        setFinished(true);
      });
    },
    [clearTimers],
  );

  useEffect(() => {
    const node = stageRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (reduced) {
      // Static hero: the most telling frame, no timers.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setStage(2);
      setAdded(2);
      setFinished(true);
      return;
    }
    if (!inView) return;
    play(TIMELINE.first);
    return clearTimers;
  }, [reduced, inView, play, clearTimers]);

  const jumpTo = (next: Stage) => {
    clearTimers();
    setFinished(true);
    setStage(next);
    setAdded(next >= 2 ? 2 : 0);
  };

  return (
    <div className="flex flex-col items-center">
      <p className="sr-only">{story.description}</p>

      <div ref={stageRef} className="menu-stage relative" data-open={inView ? '' : undefined}>
        <div className="relative rounded-[2.6rem]">
          {cover}
        <PhoneFrame className="menu-phone w-[264px] xs:w-[280px] lg:w-[300px]">
          <div aria-hidden="true" className="absolute inset-0 select-none">
            {/* Beat 0 — the camera looking at the code on the table */}
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#26211c] px-6">
              <div className="relative rounded-2xl bg-cream p-4 shadow-lift">
                <QrGlyph className="size-[118px] text-ink" />
                <p className="mt-2 text-center text-[13px] font-semibold tracking-wide text-ink">
                  {ui.table} {menu.tableNumber}
                </p>
                <span className="absolute -left-2.5 -top-2.5 size-6 rounded-tl-lg border-l-[3px] border-t-[3px] border-gold" />
                <span className="absolute -right-2.5 -top-2.5 size-6 rounded-tr-lg border-r-[3px] border-t-[3px] border-gold" />
                <span className="absolute -bottom-2.5 -left-2.5 size-6 rounded-bl-lg border-b-[3px] border-l-[3px] border-gold" />
                <span className="absolute -bottom-2.5 -right-2.5 size-6 rounded-br-lg border-b-[3px] border-r-[3px] border-gold" />
                <span
                  className="absolute inset-x-2 top-3 h-0.5 rounded-full bg-gold shadow-[0_0_12px_2px_rgb(224_176_76/0.7)] motion-safe:animate-[scan-line_1.5s_ease-in-out_infinite]"
                  style={{ ['--scan-travel' as string]: '122px' }}
                />
              </div>
              <p className="mt-7 rounded-full bg-white/12 px-3.5 py-1.5 text-[13px] font-medium text-cream">{story.scanHint}</p>
            </div>

            {/* Beats 1 and 2 — the menu slides up over the camera: "otvori" */}
            <AnimatePresence initial={false}>
              {stage >= 1 ? (
                <m.div
                  key="menu"
                  className="absolute inset-0 flex flex-col bg-cream"
                  initial={{ y: '100%' }}
                  animate={{ y: 0 }}
                  exit={{ opacity: 0, transition: { duration: 0.25 } }}
                  transition={{ duration: 0.7, ease: EASE }}
                >
                  <div className="px-4 pb-3 pt-9">
                    <div className="flex items-center gap-2.5">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-green font-display text-lg text-cream">
                        {menu.venueInitial}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-display text-[17px] leading-tight text-ink">{menu.venue}</p>
                        <p className="truncate text-[12px] text-muted">{menu.tagline.primary}</p>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-terra-soft px-2.5 py-1 text-[12px] font-semibold text-terra-ink">
                        <span className="size-1.5 rounded-full bg-terra" />
                        {ui.table} {menu.tableNumber}
                      </span>
                      <span className="text-[12px] text-muted">{ui.kitchenNote}</span>
                    </div>
                  </div>

                  <div className="flex gap-1.5 border-b border-line px-4 pb-3">
                    {menu.categories.slice(0, 3).map((cat, index) => (
                      <span
                        key={cat.id}
                        className={cn(
                          'rounded-full px-3 py-1 text-[12px] font-semibold',
                          index === 0 ? 'bg-green text-cream' : 'border border-line-strong text-ink-soft',
                        )}
                      >
                        {cat.label.primary}
                      </span>
                    ))}
                  </div>

                  <ul className="flex-1 px-4">
                    {items.map((item, index) => {
                      const isPicked = index < added;
                      return (
                        <m.li
                          key={item.id}
                          className="flex items-center gap-3 border-b border-line py-2.5 last:border-b-0"
                          initial={{ opacity: 0, y: 14 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.45, delay: 0.25 + index * 0.08, ease: EASE }}
                        >
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-display text-[15px] leading-tight text-ink">{item.name.primary}</p>
                            <p className="mt-0.5 truncate text-[12px] text-muted">{item.description.primary}</p>
                            <p className="mt-1 text-[12px] font-semibold text-ink">{formatRsd(item.price)} RSD</p>
                          </div>
                          <div className="relative">
                            <ItemThumb icon={category?.icon ?? 'coffee'} className="size-12" />
                            <m.span
                              className={cn(
                                'absolute -bottom-1.5 -right-1.5 flex size-6 items-center justify-center rounded-full text-[12px] font-bold shadow-sm',
                                isPicked ? 'bg-terra text-white' : 'bg-paper text-terra-ink ring-1 ring-line-strong',
                              )}
                              animate={isPicked ? { scale: [1, 1.45, 1] } : { scale: 1 }}
                              transition={{ duration: 0.4 }}
                            >
                              {isPicked ? 1 : <Plus className="size-3.5" strokeWidth={3} />}
                            </m.span>
                          </div>
                        </m.li>
                      );
                    })}
                  </ul>

                  <AnimatePresence>
                    {added > 0 && stage === 2 ? (
                      <m.div
                        key="cart"
                        className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 rounded-2xl bg-terra px-3.5 py-3 text-white shadow-lift"
                        initial={{ y: 80, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: 80, opacity: 0 }}
                        transition={{ duration: 0.45, ease: EASE }}
                      >
                        <span className="text-[12px] font-medium">
                          {added} {pluralForm(added, ui.itemForms)} · {formatRsd(total)} RSD
                        </span>
                        <span className="flex items-center gap-1 text-[12px] font-bold">
                          {ui.send}
                          <ArrowRight className="size-3.5" strokeWidth={2.6} />
                        </span>
                      </m.div>
                    ) : null}
                  </AnimatePresence>
                </m.div>
              ) : null}
            </AnimatePresence>

            {/* Beat 3 — order sent */}
            <AnimatePresence>
              {stage === 3 ? (
                <m.div
                  key="sent"
                  className="absolute inset-0 flex flex-col items-center justify-center bg-cream px-6 pb-24 text-center"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <m.span
                    className="flex size-16 items-center justify-center rounded-full bg-ok text-white"
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 18, delay: 0.1 }}
                  >
                    <Check className="size-8" strokeWidth={3} />
                  </m.span>
                  <p className="mt-4 font-display text-[22px] leading-tight text-ink">{ui.sentTitle}</p>
                  <p className="mt-1.5 text-[13px] font-semibold text-terra-ink">
                    {ui.table} {menu.tableNumber} · #{menu.orderNumber}
                  </p>
                  <p className="mt-2 text-[13px] leading-snug text-muted">{ui.sentText}</p>
                  <div className="mt-5 flex w-full items-center gap-1.5">
                    {ui.steps.map((step, index) => (
                      <div key={step} className="flex-1">
                        <span className={cn('block h-1.5 rounded-full', index === 0 ? 'bg-ok' : 'bg-line')} />
                        <span className={cn('mt-1.5 block text-[11px] font-medium', index === 0 ? 'text-ok' : 'text-muted')}>
                          {step}
                        </span>
                      </div>
                    ))}
                  </div>
                </m.div>
              ) : null}
            </AnimatePresence>
          </div>
        </PhoneFrame>
        </div>

        {/* The other end of the story: the waiter's phone buzzes. */}
        <AnimatePresence>
          {stage === 3 ? (
            <m.div
              key="waiter"
              aria-hidden="true"
              className="absolute -left-3 bottom-10 z-10 w-[188px] rounded-2xl border border-line bg-paper p-3 shadow-lift xs:-left-8 sm:-left-28 sm:w-[212px] lg:-left-32"
              initial={{ opacity: 0, y: 24, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
              transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.55 }}
            >
              <div className="flex items-center gap-2">
                <span className="flex size-8 items-center justify-center rounded-full bg-terra-soft text-terra-ink">
                  <BellRing className="size-4" strokeWidth={2.2} />
                </span>
                <div className="min-w-0 leading-tight">
                  <p className="text-[12px] font-semibold text-ink">{story.waiterNew}</p>
                  <p className="text-[11px] text-muted">
                    {ui.table} {menu.tableNumber} · {story.waiterTime}
                  </p>
                </div>
              </div>
              <ul className="mt-2 space-y-0.5 text-[12px] text-ink-soft">
                {picked.map((item) => (
                  <li key={item.id} className="truncate">
                    1 × {item.name.primary}
                  </li>
                ))}
              </ul>
              <span className="mt-2.5 flex items-center justify-center rounded-lg bg-green py-1.5 text-[12px] font-semibold text-cream">
                {story.waiterAccept}
              </span>
            </m.div>
          ) : null}
        </AnimatePresence>
      </div>

      {/* Stepper: where the story is, and a way to control it (jump to a beat, play again). */}
      <div role="group" aria-label={story.label} className="mt-4 flex items-center gap-1">
        {story.stages.map((label, index) => {
          const active = stage === index;
          return (
            <button
              key={label}
              type="button"
              aria-pressed={active}
              onClick={() => jumpTo(index as Stage)}
              className="group flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-full px-2"
            >
              <span
                className={cn(
                  'h-2 rounded-full transition-all duration-300',
                  active ? 'w-5 bg-terra' : 'w-2 bg-line-strong group-hover:bg-muted',
                )}
              />
              <span className={cn('text-[13px] font-semibold text-ink', active ? 'inline' : 'sr-only')}>{label}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => play(TIMELINE.replay)}
          disabled={!finished || Boolean(reduced)}
          aria-label={story.replay}
          title={story.replay}
          className="ml-1 flex size-11 items-center justify-center rounded-full text-ink-soft transition-opacity hover:text-ink disabled:opacity-0"
        >
          <RotateCcw className="size-4" strokeWidth={2.4} />
        </button>
      </div>
    </div>
  );
}
