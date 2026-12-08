'use client';

import { m } from 'framer-motion';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import type { FaqItem } from '@/content';
import { cn } from '@/lib/cn';

/**
 * Accordion: each question is a real <button> inside a heading (aria-expanded / aria-controls), the answer is a
 * labelled region. Answers stay in the HTML when closed, so search engines and "find in page" still see them.
 */
export function FaqAccordion({
  groups,
  showGroupTitles = true,
}: {
  groups: { id: string; title: string; items: FaqItem[] }[];
  showGroupTitles?: boolean;
}) {
  const firstId = groups[0] ? `${groups[0].id}-0` : '';
  const [open, setOpen] = useState<string>(firstId);

  return (
    <div className="space-y-10">
      {groups.map((group) => (
        <div key={group.id}>
          {showGroupTitles ? (
            <h3 className="mb-2 font-sans text-[0.8125rem] font-semibold uppercase tracking-[0.14em] text-muted">{group.title}</h3>
          ) : null}
          <ul className="border-t border-line-strong">
            {group.items.map((item, index) => {
              const id = `${group.id}-${index}`;
              const isOpen = open === id;
              const Heading = showGroupTitles ? 'h4' : 'h3';
              return (
                <li key={item.q} className="border-b border-line-strong">
                  <Heading className="font-sans text-base font-normal tracking-normal">
                    <button
                      type="button"
                      id={`pitanje-${id}`}
                      aria-expanded={isOpen}
                      aria-controls={`odgovor-${id}`}
                      onClick={() => setOpen(isOpen ? '' : id)}
                      className="group flex min-h-16 w-full items-center justify-between gap-4 py-4 text-left"
                    >
                      <span className="font-display text-[1.1875rem] font-medium leading-snug sm:text-[1.3125rem]">{item.q}</span>
                      <span
                        aria-hidden="true"
                        className={cn(
                          'flex size-9 shrink-0 items-center justify-center rounded-full border transition-[transform,background-color,color,border-color] duration-300',
                          isOpen ? 'rotate-45 border-terra bg-terra text-white' : 'border-line-strong bg-paper text-ink group-hover:border-ink',
                        )}
                      >
                        <Plus className="size-4" strokeWidth={2.6} />
                      </span>
                    </button>
                  </Heading>
                  <m.div
                    id={`odgovor-${id}`}
                    role="region"
                    aria-labelledby={`pitanje-${id}`}
                    aria-hidden={!isOpen}
                    initial={false}
                    animate={isOpen ? { height: 'auto', opacity: 1 } : { height: 0, opacity: 0 }}
                    transition={{ duration: 0.35, ease: [0.22, 0.8, 0.26, 1] }}
                    className="overflow-hidden"
                  >
                    <p className="max-w-2xl pb-6 pr-12 text-[1.0625rem] leading-relaxed text-ink-soft">{item.a}</p>
                  </m.div>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}
