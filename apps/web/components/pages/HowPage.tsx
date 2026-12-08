import { Demo } from '@/components/sections/Demo';
import { FinalCta } from '@/components/sections/FinalCta';
import { HowItWorks } from '@/components/sections/HowItWorks';
import { Roles } from '@/components/sections/Roles';
import { JsonLd } from '@/components/ui/JsonLd';
import { PageIntro } from '@/components/ui/PageIntro';
import type { SiteContent } from '@/content';
import { organizationSchema, pageBreadcrumb } from '@/lib/seo';

export function HowPage({ content }: { content: SiteContent }) {
  const page = content.pages.how;
  return (
    <>
      <JsonLd data={[organizationSchema(), pageBreadcrumb(content, page.eyebrow, 'how')]} />
      <PageIntro eyebrow={page.eyebrow} title={page.title} sub={page.sub} />
      <div className="[&>section]:pt-0">
        <HowItWorks content={content} heading={false} showMore={false} />
      </div>
      <Roles content={content} />
      <Demo content={content} />
      <div className="pt-16 lg:pt-24">
        <FinalCta content={content} />
      </div>
    </>
  );
}
