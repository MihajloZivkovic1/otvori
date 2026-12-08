import type { ReactNode } from 'react';
import {
  AllergenVisual,
  BrandingVisual,
  CallVisual,
  LanguageVisual,
  OrderVisual,
  PriceVisual,
  StatsVisual,
} from '@/components/features/FeatureVisuals';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import type { SiteContent } from '@/content';
import { cn } from '@/lib/cn';

type FeaturesContent = Pick<SiteContent, 'features' | 'demoMenu' | 'pricing'>;

function Card({ title, text, badge, children, className, delay }: { title: string; text: string; badge?: string; children: ReactNode; className?: string; delay?: number }) {
  return (
    <Reveal as="li" delay={delay} className={className}>
      <article className="card flex h-full flex-col gap-5 p-5 sm:p-6">
        <div className="flex min-h-[7.5rem] flex-col justify-center">{children}</div>
        <div>
          <h3 className="flex flex-wrap items-center gap-2 text-[1.375rem]">
            {title}
            {badge ? (
              <span className="rounded-full bg-green px-2 py-0.5 font-sans text-[12px] font-bold uppercase tracking-wider text-cream">
                {badge}
              </span>
            ) : null}
          </h3>
          <p className="mt-2 leading-relaxed text-ink-soft">{text}</p>
        </div>
      </article>
    </Reveal>
  );
}

export function Features({ content }: { content: FeaturesContent }) {
  const { features, demoMenu, pricing } = content;
  const { items, visuals } = features;
  const ui = demoMenu.ui.primary;

  return (
    <section id="sta-dobijas" aria-labelledby="sta-dobijas-naslov" className="section pt-4 lg:pt-6">
      {/* The previous site's anchor for this section. */}
      <span id="dobijas" />
      <div className="container-page">
        <SectionHeading id="sta-dobijas-naslov" eyebrow={features.eyebrow} title={features.title} sub={features.sub} />

        <ul className="mt-12 grid gap-5 md:grid-cols-2 lg:mt-16 lg:grid-cols-12">
          {/* The headline feature gets the dark card and the most room. */}
          <Reveal as="li" className="md:col-span-2 lg:col-span-7 lg:row-span-2">
            <article className="on-dark relative flex h-full flex-col justify-between gap-8 overflow-hidden rounded-[var(--radius-card)] bg-green p-6 text-on-green sm:p-8 md:flex-row md:items-center lg:flex-col lg:items-stretch">
              <div aria-hidden="true" className="absolute -right-24 -top-24 size-72 rounded-full bg-green-mid/50" />
              <div className="relative md:w-1/2 lg:flex lg:w-auto lg:flex-1 lg:items-center">
                <OrderVisual v={visuals.order} />
              </div>
              <div className="relative md:w-1/2 lg:w-auto">
                <h3 className="text-[1.75rem] sm:text-[2rem]">{items.orders.title}</h3>
                <p className="mt-3 max-w-lg text-[1.0625rem] leading-relaxed text-on-green-muted">{items.orders.text}</p>
              </div>
            </article>
          </Reveal>

          <Card title={items.call.title} text={items.call.text} className="lg:col-span-5" delay={0.08}>
            <CallVisual v={visuals.call} />
          </Card>
          <Card title={items.prices.title} text={items.prices.text} className="lg:col-span-5" delay={0.14}>
            <PriceVisual v={visuals.price} />
          </Card>

          <Card title={items.allergens.title} text={items.allergens.text} className="lg:col-span-3">
            <AllergenVisual ui={ui} />
          </Card>
          <Card title={items.stats.title} text={items.stats.text} className="lg:col-span-3" delay={0.06}>
            <StatsVisual v={visuals.stats} />
          </Card>
          <Card title={items.languages.title} text={items.languages.text} className="lg:col-span-3" delay={0.12}>
            <LanguageVisual v={visuals.languages} label={items.languages.title} />
          </Card>
          <Card title={items.branding.title} text={items.branding.text} badge={items.branding.badge ?? pricing.plans.pro.name} className={cn('lg:col-span-3')} delay={0.18}>
            <BrandingVisual v={visuals.branding} initial={demoMenu.venueInitial} label={items.branding.title} />
          </Card>
        </ul>
      </div>
    </section>
  );
}
