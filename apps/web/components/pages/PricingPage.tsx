import { Faq } from '@/components/sections/Faq';
import { FinalCta } from '@/components/sections/FinalCta';
import { Pricing } from '@/components/sections/Pricing';
import { Setup } from '@/components/sections/Setup';
import { JsonLd } from '@/components/ui/JsonLd';
import { PageIntro } from '@/components/ui/PageIntro';
import type { SiteContent } from '@/content';
import { faqSchema, organizationSchema, pageBreadcrumb, softwareSchema } from '@/lib/seo';

export function PricingPage({ content }: { content: SiteContent }) {
  const page = content.pages.pricing;
  const pricingFaq = content.faq.groups.filter((group) => group.id === 'pricing');
  return (
    <>
      <JsonLd
        data={[organizationSchema(), softwareSchema(content), faqSchema(pricingFaq), pageBreadcrumb(content, page.eyebrow, 'pricing')]}
      />
      <PageIntro eyebrow={page.eyebrow} title={page.title} sub={page.sub} />
      <Pricing content={content} heading={false} showMore={false} />
      <Setup content={content} />
      <Faq content={content} only={['pricing']} title={page.faqTitle} />
      <FinalCta content={content} />
    </>
  );
}
