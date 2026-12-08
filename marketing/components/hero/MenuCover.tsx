import { Mark } from '@/components/brand/Mark';
import { QrGlyph } from '@/components/brand/QrGlyph';

interface MenuCoverProps {
  label: string;
  hint: string;
  tagline: string;
}

/** The front of the printed menu: bottle-green board, gold rule, the word "Meni". */
function Face({ label, hint, tagline }: MenuCoverProps) {
  return (
    <div className="menu-cover-face bg-green-deep text-on-green">
      <div className="absolute inset-3 rounded-[2rem] border border-gold/45" />
      <div className="absolute inset-0 flex flex-col items-center justify-between px-8 py-14 text-center">
        <Mark size={34} className="text-gold" />
        <div>
          <p className="font-display text-[3.4rem] leading-none tracking-tight">{label}</p>
          <span className="mx-auto mt-5 block size-2 rotate-45 bg-gold" />
          <p className="mt-5 text-[0.75rem] font-semibold uppercase tracking-[0.2em] text-on-green-muted">{tagline}</p>
        </div>
        <div className="flex items-center gap-3 rounded-xl bg-cream px-3 py-2 text-ink">
          <QrGlyph className="size-9" />
          <span className="text-sm font-semibold">{hint}</span>
        </div>
      </div>
    </div>
  );
}

/**
 * The closed menu lying over the hero phone. `globals.css` opens it: on desktop the whole cover swings on its left
 * edge in 3D; on phones its two halves slide apart. It is decoration only and vanishes for reduced motion.
 */
export function MenuCover(props: MenuCoverProps) {
  return (
    <div className="menu-cover" aria-hidden="true">
      <div className="menu-cover-back bg-cream-deep">
        <div className="absolute inset-3 rounded-[2rem] border border-line-strong" />
      </div>
      <div className="menu-cover-half menu-cover-top">
        <Face {...props} />
      </div>
      <div className="menu-cover-half menu-cover-bottom">
        <Face {...props} />
      </div>
    </div>
  );
}
