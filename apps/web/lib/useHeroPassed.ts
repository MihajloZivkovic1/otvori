'use client';

import { useEffect, useState } from 'react';

/**
 * True once the hero's own call to action (`[data-hero-cta]`) has scrolled out above the viewport — the moment the
 * header button and the sticky phone bar take over, so there is never more than one primary button on screen.
 * Pages without a hero button report true from the start.
 */
export function useHeroPassed(): boolean {
  const [passed, setPassed] = useState(false);

  useEffect(() => {
    const target = document.querySelector('[data-hero-cta]');
    if (!target) {
      // No hero on this page: there is nothing to wait for.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPassed(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        setPassed(!entry.isIntersecting && entry.boundingClientRect.top < 0);
      },
      { rootMargin: '-64px 0px 0px 0px' },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  return passed;
}
