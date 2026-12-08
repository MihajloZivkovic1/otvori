import { FaqAccordion } from '@/components/faq/FaqAccordion';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import type { FaqGroup, SiteContent } from '@/content';
import { links } from '@/lib/site';

interface FaqProps {
  content: Pick<SiteContent, 'faq'>;
  /** Show only some groups (the pricing page shows just the pricing questions). */
  only?: FaqGroup['id'][];
  title?: string;
}

export function Faq({ content, only, title }: FaqProps) {
  const { faq } = content;
  const groups = only ? faq.groups.filter((group) => only.includes(group.id)) : faq.groups;
  return (
    <section id="pitanja" aria-labelledby="pitanja-naslov" className="section">
      <div className="container-page grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeading
            id="pitanja-naslov"
            eyebrow={faq.eyebrow}
            title={title ?? faq.title}
            sub={
              <>
                {faq.sub}{' '}
                <a href={`mailto:${links.email}`} className="font-semibold text-ink underline decoration-terra decoration-2 underline-offset-4">
                  {links.email}
                </a>
                .
              </>
            }
          />
        </div>
        <Reveal>
          <FaqAccordion groups={groups} showGroupTitles={groups.length > 1} />
        </Reveal>
      </div>
    </section>
  );
}
