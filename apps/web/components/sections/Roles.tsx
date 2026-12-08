import { BellRing, Check, Smartphone, Store } from 'lucide-react';
import { Reveal } from '@/components/ui/Reveal';
import type { SiteContent } from '@/content';

const ICONS = { guest: Smartphone, waiter: BellRing, owner: Store } as const;

/** /kako-radi: what each of the three people sees, and the four steps of rolling it out. */
export function Roles({ content }: { content: Pick<SiteContent, 'pages'> }) {
  const page = content.pages.how;
  return (
    <>
      <section aria-labelledby="uloge-naslov" className="section bg-cream-deep">
        <div className="container-page">
          <Reveal>
            <h2 id="uloge-naslov" className="h-section">
              {page.rolesTitle}
            </h2>
          </Reveal>
          <ul className="mt-10 grid gap-5 md:grid-cols-3">
            {page.roles.map((role, index) => {
              const Icon = ICONS[role.key];
              return (
                <Reveal as="li" key={role.key} delay={index * 0.1}>
                  <article className="card h-full p-6 sm:p-7">
                    <span className="flex size-12 items-center justify-center rounded-2xl bg-green text-cream">
                      <Icon className="size-6" strokeWidth={2} aria-hidden="true" />
                    </span>
                    <h3 className="mt-5 text-[1.75rem]">{role.title}</h3>
                    <ul className="mt-4 space-y-3">
                      {role.points.map((point) => (
                        <li key={point} className="flex items-start gap-3 leading-relaxed text-ink-soft">
                          <Check className="mt-1.5 size-4 shrink-0 text-ok" strokeWidth={3} aria-hidden="true" />
                          {point}
                        </li>
                      ))}
                    </ul>
                  </article>
                </Reveal>
              );
            })}
          </ul>
        </div>
      </section>

      <section aria-labelledby="uvodjenje-naslov" className="section">
        <div className="container-page">
          <Reveal className="max-w-2xl">
            <h2 id="uvodjenje-naslov" className="h-section">
              {page.rolloutTitle}
            </h2>
            <p className="lead mt-5">{page.rolloutSub}</p>
          </Reveal>
          <ol className="mt-10 grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {page.rollout.map((step, index) => (
              <Reveal as="li" key={step.title} delay={index * 0.1} className="relative border-t-2 border-ink pt-5">
                <span aria-hidden="true" className="font-display text-[2.5rem] leading-none text-terra/80">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-2 text-[1.375rem]">{step.title}</h3>
                <p className="mt-2 leading-relaxed text-ink-soft">{step.text}</p>
                <p className="mt-3 inline-flex rounded-full bg-sage px-3 py-1 text-[0.875rem] font-semibold text-green">{step.time}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
