'use client';

import { animate, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { formatRsd } from '@/lib/site';

/**
 * A number that counts from its previous value to the new one ("1.490" → "14.900").
 * React renders the first value once; after that the text is written straight to the node, frame by frame.
 */
export function AnimatedNumber({ value, className, duration = 0.65 }: { value: number; className?: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const previous = useRef(value);
  const [initial] = useState(value);
  const reduced = useReducedMotion();

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const from = previous.current;
    previous.current = value;
    if (from === value) return;
    if (reduced) {
      node.textContent = formatRsd(value);
      return;
    }
    const controls = animate(from, value, {
      duration,
      ease: [0.22, 0.8, 0.26, 1],
      onUpdate: (latest) => {
        node.textContent = formatRsd(latest);
      },
    });
    return () => controls.stop();
  }, [value, reduced, duration]);

  return (
    <span ref={ref} className={className} style={{ fontVariantNumeric: 'tabular-nums' }}>
      {formatRsd(initial)}
    </span>
  );
}
