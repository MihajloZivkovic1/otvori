import { Mark } from '@/components/brand/Mark';
import { ArrowLink, ButtonLink } from '@/components/ui/ButtonLink';
import { Reveal } from '@/components/ui/Reveal';
import type { SiteContent } from '@/content';
import { links } from '@/lib/site';

type FinalCtaContent = Pick<SiteContent, 'finalCta' | 'cta' | 'a11y'>;

export function FinalCta({ content }: { content: FinalCtaContent }) {
  const { finalCta, cta, a11y } = content;
  return (
    <section aria-labelledby="zavrsni-naslov" data-final-cta="" className="pb-16 lg:pb-24">
      <div className="container-page">
        <Reveal className="on-dark relative overflow-hidden rounded-[2rem] bg-green px-6 py-14 text-on-green sm:px-12 sm:py-20 lg:px-20">
          <Mark size={420} className="pointer-events-none absolute -right-16 top-1/2 size-[22rem] -translate-y-1/2 text-on-green/[0.07] sm:size-[28rem]" />
          <div className="relative max-w-2xl">
            <h2 id="zavrsni-naslov" className="text-[clamp(2.125rem,1.3rem+3.6vw,4rem)]">
              {finalCta.title}
            </h2>
            <p className="lead mt-5">{finalCta.text}</p>
            <div className="mt-8 flex flex-col gap-x-7 gap-y-3 sm:flex-row sm:items-center">
              <ButtonLink href={links.register} size="lg" arrow className="w-full sm:w-auto" data-cta="final">
                {cta.primary}
              </ButtonLink>
              <ArrowLink href={links.demoMenu} external className="self-center sm:self-auto">
                {cta.demo}
                <span className="sr-only"> ({a11y.externalLink})</span>
              </ArrowLink>
            </div>
            <p className="mt-4 text-center text-[0.9375rem] text-on-green-muted sm:text-left">{cta.note}</p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
