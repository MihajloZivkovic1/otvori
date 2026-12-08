import { Check } from 'lucide-react';
import { HeroStory } from '@/components/hero/HeroStory';
import { MenuCover } from '@/components/hero/MenuCover';
import { ArrowLink, ButtonLink } from '@/components/ui/ButtonLink';
import type { SiteContent } from '@/content';
import { links } from '@/lib/site';

type HeroContent = Pick<SiteContent, 'hero' | 'cta' | 'demoMenu' | 'tagline' | 'a11y'>;

/** Splits the title around its highlighted part so the highlight can carry the hand-drawn underline. */
function Title({ title, highlight }: { title: string; highlight: string }) {
  const index = title.indexOf(highlight);
  if (index < 0) return <>{title}</>;
  return (
    <>
      {title.slice(0, index)}
      <span className="relative inline-block whitespace-nowrap text-terra-ink">
        {highlight}
        <svg
          aria-hidden="true"
          viewBox="0 0 300 14"
          preserveAspectRatio="none"
          className="absolute -bottom-1.5 left-0 h-2.5 w-full text-terra/70 lg:-bottom-2 lg:h-3"
        >
          <path d="M3 9C48 3 92 12 140 7s98-5 157 1" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      </span>
      {title.slice(index + highlight.length)}
    </>
  );
}

export function Hero({ content }: { content: HeroContent }) {
  const { hero, cta, demoMenu, tagline, a11y } = content;
  return (
    <section aria-labelledby="hero-naslov" className="relative overflow-x-clip pb-14 pt-[calc(var(--header-h)+2.25rem)] lg:pb-24 lg:pt-[calc(var(--header-h)+4.5rem)]">
      <div className="container-page grid items-center gap-x-10 gap-y-12 lg:grid-cols-[1.08fr_0.92fr]">
        <div className="relative z-10">
          <p className="eyebrow">{hero.eyebrow}</p>
          <h1
            id="hero-naslov"
            className="mt-5 text-[clamp(2.125rem,1.05rem+5.2vw,4.75rem)] leading-[1.03] tracking-[-0.03em]"
          >
            <Title title={hero.title} highlight={hero.titleHighlight} />
          </h1>
          <p className="lead mt-6 max-w-xl">{hero.sub}</p>

          <div className="mt-8 flex flex-col gap-x-7 gap-y-3 sm:flex-row sm:items-center">
            <ButtonLink href={links.register} size="lg" arrow data-hero-cta="" data-cta="hero" className="w-full sm:w-auto">
              {cta.primary}
            </ButtonLink>
            <ArrowLink href={links.demoMenu} external className="self-center sm:self-auto">
              {cta.demo}
              <span className="sr-only"> ({a11y.externalLink})</span>
            </ArrowLink>
          </div>
          <p className="mt-4 text-center text-[0.9375rem] text-muted sm:text-left">{cta.note}</p>

          <ul className="mt-8 flex flex-col gap-2.5 border-t border-line pt-6 text-[0.9375rem] font-medium text-ink-soft sm:flex-row sm:flex-wrap sm:gap-x-6">
            {hero.points.map((point) => (
              <li key={point} className="flex items-center gap-2">
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-sage text-green">
                  <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
                </span>
                {point}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mx-auto flex w-full max-w-md justify-center lg:max-w-none lg:justify-end lg:pr-6 3xl:pr-16">
          {/* An arch behind the phone — a doorway, since the product is about opening. */}
          <div
            aria-hidden="true"
            className="absolute left-1/2 top-10 h-[86%] w-[min(26rem,92%)] -translate-x-1/2 rounded-t-[13rem] bg-cream-deep lg:left-auto lg:right-[-1.5rem] lg:translate-x-0 3xl:right-6"
          />
          <div aria-hidden="true" className="absolute right-[6%] top-2 size-16 rounded-full bg-gold/70 lg:right-[1%] lg:size-24" />
          <div className="relative lg:mr-12">
            <HeroStory
              menu={demoMenu}
              story={hero.story}
              cover={<MenuCover label={hero.cover.label} hint={hero.cover.hint} tagline={tagline} />}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
