import { MapPin, Quote } from 'lucide-react';
import { Reveal } from '@/components/ui/Reveal';
import type { SiteContent } from '@/content';

type ProofContent = Pick<SiteContent, 'proof'>;

/**
 * Social proof. The city list is real; the venue names and the quotes are PLACEHOLDERS until real ones arrive, and
 * every placeholder is labelled on the page itself (`proof.placeholderTag`), not only in the code.
 */
export function Proof({ content }: { content: ProofContent }) {
  const { proof } = content;
  const hasPlaceholders = proof.testimonials.some((entry) => entry.placeholder);
  return (
    <section aria-labelledby="lokali-naslov" className="section bg-cream-deep">
      <div className="container-page">
        <Reveal className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow">{proof.eyebrow}</p>
            <h2 id="lokali-naslov" className="h-section mt-4">
              {proof.title}
            </h2>
          </div>
          <ul className="flex flex-wrap gap-2">
            {proof.cities.map((city) => (
              <li key={city} className="inline-flex items-center gap-1.5 rounded-full bg-paper px-3.5 py-2 text-[0.9375rem] font-semibold shadow-card">
                <MapPin className="size-4 text-terra-ink" strokeWidth={2.4} aria-hidden="true" />
                {city}
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal className="mt-10">
          <ul className="grid grid-cols-2 gap-x-6 gap-y-4 border-y border-line-strong py-6 sm:grid-cols-3 lg:grid-cols-6">
            {proof.logos.map((name) => (
              <li key={name} className="text-center font-display text-[1.0625rem] leading-tight text-ink-soft">
                {name}
              </li>
            ))}
          </ul>
          {hasPlaceholders ? <p className="mt-3 text-center text-[0.875rem] text-muted">{proof.logosNote}</p> : null}
        </Reveal>

        <ul className="mt-10 grid gap-5 md:grid-cols-3">
          {proof.testimonials.map((entry, index) => (
            <Reveal as="li" key={entry.quote} delay={index * 0.1}>
              <figure className="card relative flex h-full flex-col p-6 sm:p-7">
                <div className="flex items-start justify-between gap-3">
                  <Quote className="size-8 -scale-x-100 text-terra/40" strokeWidth={2} aria-hidden="true" />
                  {entry.placeholder ? (
                    <span className="rounded-full border border-dashed border-muted px-2.5 py-0.5 text-[0.75rem] font-semibold uppercase tracking-wider text-muted">
                      {proof.placeholderTag}
                    </span>
                  ) : null}
                </div>
                <blockquote className="mt-4 flex-1 font-display text-[1.3rem] leading-snug">{entry.quote}</blockquote>
                <figcaption className="mt-6 border-t border-line pt-4 text-[0.9375rem]">
                  <span className="font-semibold">{entry.name}</span>
                  <span className="text-muted">
                    {' '}
                    · {entry.role}, {entry.city}
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
