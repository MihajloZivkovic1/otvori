import { Check } from 'lucide-react';
import { Mark } from '@/components/brand/Mark';
import { QrGlyph } from '@/components/brand/QrGlyph';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { Reveal } from '@/components/ui/Reveal';
import type { SiteContent } from '@/content';
import { cn } from '@/lib/cn';

type SetupContent = Pick<SiteContent, 'setup' | 'cta' | 'tagline' | 'routes'>;

/** The printed table card we leave on every table. Sizes are in em, so one class scales the whole card. */
function TableCard({ table, logo, tagline, className }: { table: string; logo: string; tagline: string; className?: string }) {
  return (
    <div className={cn('w-[12.5em] rounded-[1em] border border-line bg-paper p-[1em] text-ink shadow-lift', className)}>
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-[0.35em] text-terra-ink">
          <Mark size={18} className="size-[1.15em]" />
          <span className="font-display text-[0.95em] leading-none">otvori</span>
        </span>
        <span className="rounded-[0.4em] border border-dashed border-line-strong px-[0.5em] py-[0.2em] text-[0.6em] font-semibold uppercase tracking-wider text-muted">
          {logo}
        </span>
      </div>
      <QrGlyph className="mx-auto mt-[0.9em] size-[7.6em]" />
      <p className="mt-[0.5em] text-center font-display text-[1.7em] leading-none">{table}</p>
      <p className="mt-[0.55em] text-center text-[0.62em] font-semibold uppercase tracking-[0.16em] text-muted">{tagline}</p>
    </div>
  );
}

export function Setup({ content }: { content: SetupContent }) {
  const { setup, cta, tagline, routes } = content;
  return (
    <section id="unos-menija" aria-labelledby="unos-menija-naslov" className="section overflow-x-clip">
      <div className="container-page grid items-center gap-14 lg:grid-cols-2 lg:gap-16">
        <div>
          <Reveal>
            <p className="eyebrow">{setup.eyebrow}</p>
            <h2 id="unos-menija-naslov" className="h-section mt-4">
              {setup.title}
            </h2>
            <p className="lead mt-5 max-w-xl">{setup.text}</p>
          </Reveal>

          <ul className="mt-8 space-y-3.5">
            {setup.list.map((entry, index) => (
              <Reveal as="li" key={entry} delay={0.08 * index} y={14} className="flex items-start gap-3 text-[1.0625rem] font-medium">
                <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-sage text-green">
                  <Check className="size-4" strokeWidth={3} aria-hidden="true" />
                </span>
                {entry}
              </Reveal>
            ))}
          </ul>

          <Reveal className="mt-9 flex flex-col gap-5 border-t border-line pt-7 sm:flex-row sm:items-center sm:justify-between">
            <p>
              <span className="block font-display text-[2rem] leading-none tracking-tight">{setup.price}</span>
              <span className="mt-1.5 block text-[0.9375rem] text-muted">{setup.priceNote}</span>
            </p>
            {/* Outline on purpose: terracotta is reserved for the free-trial button. */}
            <ButtonLink href={routes.contact} variant="outline" size="lg" arrow data-cta="setup">
              {cta.quote}
            </ButtonLink>
          </Reveal>
        </div>

        <div aria-hidden="true" className="relative mx-auto h-[22rem] w-full max-w-md select-none sm:h-[26rem]">
          <div className="absolute inset-x-0 bottom-0 h-[42%] rounded-[50%] bg-cream-deep" />
          <div className="absolute inset-x-[12%] bottom-[9%] h-[18%] rounded-[50%] bg-[#dccbae]/70" />
          <Reveal y={40} className="absolute left-[4%] top-[14%] text-[0.8rem] sm:text-[0.95rem]">
            <TableCard table={`${setup.card.table} 8`} logo={setup.card.logo} tagline={tagline} className="-rotate-[8deg]" />
          </Reveal>
          <Reveal y={40} delay={0.15} className="absolute right-[2%] top-[4%] text-[0.9rem] sm:text-[1.1rem]">
            <TableCard table={`${setup.card.table} 7`} logo={setup.card.logo} tagline={tagline} className="rotate-[5deg]" />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
