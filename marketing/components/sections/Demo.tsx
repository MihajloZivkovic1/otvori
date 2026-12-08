import { DemoLoader } from '@/components/demo/DemoLoader';
import { ArrowLink } from '@/components/ui/ButtonLink';
import { SectionHeading } from '@/components/ui/SectionHeading';
import type { SiteContent } from '@/content';
import { links } from '@/lib/site';

type DemoContent = Pick<SiteContent, 'demo' | 'demoMenu' | 'a11y'>;

export function Demo({ content }: { content: DemoContent }) {
  const { demo, demoMenu, a11y } = content;
  return (
    <section id="demo" aria-labelledby="demo-naslov" className="on-dark section relative overflow-hidden bg-green text-on-green">
      <div aria-hidden="true" className="absolute -left-40 top-1/3 size-[30rem] rounded-full bg-green-mid/35" />
      <div aria-hidden="true" className="absolute -right-32 -top-32 size-96 rounded-full bg-green-deep/70" />
      <div className="container-page relative grid gap-12 xl:grid-cols-[0.72fr_1.28fr] xl:gap-10">
        <div className="xl:sticky xl:top-28 xl:self-start">
          <SectionHeading id="demo-naslov" eyebrow={demo.eyebrow} title={demo.title} sub={demo.sub} />
          <ArrowLink href={links.demoMenu} external className="mt-6">
            {demo.realDemo}
            <span className="sr-only"> ({a11y.externalLink})</span>
          </ArrowLink>
        </div>
        <DemoLoader menu={demoMenu} copy={demo} />
      </div>
    </section>
  );
}
