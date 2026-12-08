import { PricingPlans } from '@/components/pricing/PricingPlans';
import { ArrowLink } from '@/components/ui/ButtonLink';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import type { SiteContent } from '@/content';

type PricingContent = Pick<SiteContent, 'pricing' | 'cta' | 'routes'>;

interface PricingProps {
  content: PricingContent;
  /** Off on /cene, which has its own h1 above and nowhere "more" to go. */
  heading?: boolean;
  showMore?: boolean;
}

export function Pricing({ content, heading = true, showMore = true }: PricingProps) {
  const { pricing, cta, routes } = content;
  return (
    <section id="cene" aria-labelledby={heading ? 'cene-naslov' : undefined} aria-label={heading ? undefined : pricing.eyebrow} className={heading ? 'section' : 'pb-16 lg:pb-24'}>
      <div className="container-page">
        {heading ? <SectionHeading id="cene-naslov" eyebrow={pricing.eyebrow} title={pricing.title} sub={pricing.sub} align="center" /> : null}

        <Reveal className={heading ? 'mt-10' : ''}>
          <PricingPlans copy={pricing} cta={cta.primary} planHeading={heading ? 'h3' : 'h2'} />
        </Reveal>

        <Reveal className="mx-auto mt-10 max-w-4xl text-center">
          <p className="font-semibold">{pricing.trialNote}</p>
          <p className="mx-auto mt-3 max-w-2xl text-[0.9375rem] leading-relaxed text-muted">{pricing.setupLine}</p>
          <div className="mt-3 flex flex-wrap justify-center gap-x-8">
            <ArrowLink href={routes.contact}>{cta.quote}</ArrowLink>
            {showMore ? <ArrowLink href={routes.pricing}>{pricing.more}</ArrowLink> : null}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
