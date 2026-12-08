'use client';

import { LazyMotion, MotionConfig, domAnimation } from 'framer-motion';
import type { ReactNode } from 'react';

/**
 * Framer Motion, the light way: `LazyMotion` + the `m.*` components ship the animation features once (~15 KB)
 * instead of the full `motion` bundle, and `reducedMotion="user"` drops movement for people who asked for that.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user" transition={{ duration: 0.5, ease: [0.22, 0.8, 0.26, 1] }}>
        {children}
      </MotionConfig>
    </LazyMotion>
  );
}
