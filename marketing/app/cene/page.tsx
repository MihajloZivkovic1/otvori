import type { Metadata } from 'next';
import { Faq } from '@/components/sections/Faq';
import { FinalCta } from '@/components/sections/FinalCta';
import { Pricing } from '@/components/sections/Pricing';
import { Setup } from '@/components/sections/Setup';
import { JsonLd } from '@/components/ui/JsonLd';
import { PageIntro } from '@/components/ui/PageIntro';
import { getContent } from '@/content';
import { breadcrumbSchema, faqSchema, organizationSchema, pageMetadata, softwareSchema } from '@/lib/seo';

const content = getContent();
const PATH = '/cene/';

export const metadata: Metadata = pageMetadata(content, content.meta.pricing, PATH);

export default function PricingPage() {
  const page = content.pages.pricing;
  const pricingFaq = content.faq.groups.filter((group) => group.id === 'pricing');
  return (
    <>
      <JsonLd
        data={[
          organizationSchema(),
          softwareSchema(content),
          faqSchema(pricingFaq),
          breadcrumbSchema(content.meta.siteName, page.eyebrow, PATH),
        ]}
      />
      <PageIntro eyebrow={page.eyebrow} title={page.title} sub={page.sub} />
      <Pricing content={content} heading={false} showMore={false} />
      <Setup content={content} />
      <Faq content={content} only={['pricing']} title={page.faqTitle} />
      <FinalCta content={content} />
    </>
  );
}
