import { Mark } from './Mark';
import { WORDMARK_PATH, WORDMARK_VIEWBOX } from './wordmark-path';

/**
 * Brand lockup: the mark + "otvori". `height` is the x-height-ish text height in px; colour comes from `currentColor`.
 * Decorative by default — the link around it carries the accessible name.
 */
export function Wordmark({ height = 22, className }: { height?: number; className?: string }) {
  const markSize = Math.round(height * 1.3);
  return (
    <span className={`inline-flex items-center ${className ?? ''}`} style={{ gap: Math.round(height * 0.42) }}>
      <Mark size={markSize} />
      <svg
        height={height}
        viewBox={WORDMARK_VIEWBOX}
        aria-hidden="true"
        focusable="false"
        style={{ width: 'auto', overflow: 'visible' }}
      >
        <path d={WORDMARK_PATH} fill="currentColor" />
      </svg>
    </span>
  );
}
