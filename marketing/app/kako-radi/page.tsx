import type { Metadata } from 'next';
import { Demo } from '@/components/sections/Demo';
import { FinalCta } from '@/components/sections/FinalCta';
import { HowItWorks } from '@/components/sections/HowItWorks';
import { Roles } from '@/components/sections/Roles';
import { JsonLd } from '@/components/ui/JsonLd';
import { PageIntro } from '@/components/ui/PageIntro';
import { getContent } from '@/content';
import { breadcrumbSchema, organizationSchema, pageMetadata } from '@/lib/seo';

const content = getContent();
const PATH = '/kako-radi/';

export const metadata: Metadata = pageMetadata(content, content.meta.how, PATH);

export default function HowPage() {
  const page = content.pages.how;
  return (
    <>
      <JsonLd data={[organizationSchema(), breadcrumbSchema(content.meta.siteName, page.eyebrow, PATH)]} />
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
