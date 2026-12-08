'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import type { DemoMenu, SiteContent } from '@/content';
import { DemoHints } from './DemoHints';

interface DemoLoaderProps {
  menu: DemoMenu;
  copy: SiteContent['demo'];
}

/** Same footprint as the real demo, so nothing moves when it arrives. */
function Placeholder({ copy }: Pick<DemoLoaderProps, 'copy'>) {
  return (
    <div>
      <DemoHints hints={copy.hints} />
      <div className="mt-8 grid items-start justify-items-center gap-x-6 gap-y-10 md:grid-cols-2">
        {[copy.guestLabel, copy.waiterLabel].map((label, index) => (
          <div key={label} className="w-full max-w-[21.25rem]">
            <p className="mb-3 text-center text-[0.8125rem] font-semibold uppercase tracking-[0.14em] text-on-green-muted">{label}</p>
            <div className="rounded-[2.6rem] bg-ink p-[9px] ring-1 ring-white/15">
              <div
                className={`flex items-center justify-center rounded-[2.05rem] bg-cream/95 text-[0.9375rem] text-muted ${
                  index === 0 ? 'h-[39.5rem]' : 'h-[30rem] md:h-[39.5rem]'
                }`}
              >
                {index === 0 ? copy.loading : null}
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 h-11" />
    </div>
  );
}

const InteractiveDemo = dynamic(() => import('./InteractiveDemo').then((module) => module.InteractiveDemo), { ssr: false });

/**
 * The demo is the heaviest interactive piece of the page and sits far below the fold, so its code is only fetched
 * when the section comes within a screen of the viewport.
 */
export function DemoLoader({ menu, copy }: DemoLoaderProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: '700px 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!near) return;
    let cancelled = false;
    void import('./InteractiveDemo').then(() => {
      if (!cancelled) setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, [near]);

  return <div ref={ref}>{ready ? <InteractiveDemo menu={menu} copy={copy} /> : <Placeholder copy={copy} />}</div>;
}
