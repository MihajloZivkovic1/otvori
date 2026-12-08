import { ArrowRight } from 'lucide-react';
import { StepArt } from '@/components/how/StepArt';
import { ArrowLink } from '@/components/ui/ButtonLink';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import type { SiteContent } from '@/content';

type HowContent = Pick<SiteContent, 'how' | 'demoMenu' | 'features' | 'routes'>;

interface HowItWorksProps {
  content: HowContent;
  /** Link to the longer /kako-radi page (off on that page itself). */
  showMore?: boolean;
  /** When the page already has its own h1/intro above, the section heading is left out. */
  heading?: boolean;
}

export function HowItWorks({ content, showMore = true, heading = true }: HowItWorksProps) {
  const { how, demoMenu, features, routes } = content;
  // Without the section heading (on /kako-radi the page h1 sits right above) the step titles move up one level.
  const StepHeading = heading ? 'h3' : 'h2';
  const ui = demoMenu.ui.primary;
  const labels = {
    table: `${ui.table} ${demoMenu.tableNumber}`,
    send: ui.send,
    accept: features.visuals.order.accept,
    domain: 'lokal.otvori.menu',
  };

  return (
    <section id="kako-radi" aria-labelledby={heading ? 'kako-radi-naslov' : undefined} aria-label={heading ? undefined : how.eyebrow} className="section">
      {/* `#kako` was this section's anchor on the previous site; blog posts and old links still use it. */}
      {heading ? <span id="kako" /> : null}
      <div className="container-page">
        {heading ? <SectionHeading id="kako-radi-naslov" eyebrow={how.eyebrow} title={how.title} sub={how.sub} /> : null}

        <ol className={`grid gap-6 lg:grid-cols-3 lg:gap-7 ${heading ? 'mt-12 lg:mt-16' : ''}`}>
          {how.steps.map((step, index) => (
            <Reveal as="li" key={step.key} delay={index * 0.12} className="relative">
              <article className="card h-full p-4 pb-7 sm:p-5 sm:pb-8">
                <StepArt kind={step.key} labels={labels} />
                <div className="mt-6 flex items-baseline gap-3 px-1.5">
                  <span aria-hidden="true" className="font-display text-[2.5rem] leading-none text-terra/80">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <StepHeading className="text-[1.75rem]">{step.title}</StepHeading>
                </div>
                <p className="mt-3 px-1.5 text-[1.0625rem] leading-relaxed text-ink-soft">{step.text}</p>
                {step.note ? <p className="mt-3 px-1.5 text-[0.9375rem] leading-relaxed text-muted">{step.note}</p> : null}
              </article>
              {index < how.steps.length - 1 ? (
                <span
                  aria-hidden="true"
                  className="absolute -right-[1.35rem] top-[7.5rem] z-10 hidden size-9 items-center justify-center rounded-full border border-line bg-paper text-terra-ink shadow-card lg:flex"
                >
                  <ArrowRight className="size-4" strokeWidth={2.6} />
                </span>
              ) : null}
            </Reveal>
          ))}
        </ol>

        {showMore ? (
          <Reveal className="mt-8 lg:mt-10">
            <ArrowLink href={routes.how}>{how.more}</ArrowLink>
          </Reveal>
        ) : null}
      </div>
    </section>
  );
}
