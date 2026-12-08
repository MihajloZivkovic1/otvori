'use client';

import { m } from 'framer-motion';
import type { ReactNode } from 'react';

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Seconds. */
  delay?: number;
  /** Vertical travel in px. */
  y?: number;
  as?: 'div' | 'li' | 'section';
}

/**
 * Fades and lifts its children into place the first time they scroll into view.
 * `data-reveal` lets the <noscript> rule in the layout show everything when JavaScript is off.
 */
export function Reveal({ children, className, delay = 0, y = 22, as = 'div' }: RevealProps) {
  const Tag = as === 'li' ? m.li : as === 'section' ? m.section : m.div;
  return (
    <Tag
      data-reveal=""
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 0.6, delay, ease: [0.22, 0.8, 0.26, 1] }}
    >
      {children}
    </Tag>
  );
}
