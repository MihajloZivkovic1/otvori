import { Demo } from '@/components/sections/Demo';
import { Faq } from '@/components/sections/Faq';
import { Features } from '@/components/sections/Features';
import { FinalCta } from '@/components/sections/FinalCta';
import { Hero } from '@/components/sections/Hero';
import { HowItWorks } from '@/components/sections/HowItWorks';
import { Pricing } from '@/components/sections/Pricing';
import { Proof } from '@/components/sections/Proof';
import { Setup } from '@/components/sections/Setup';
import { JsonLd } from '@/components/ui/JsonLd';
import type { SiteContent } from '@/content';
import { faqSchema, organizationSchema, softwareSchema } from '@/lib/seo';

export function HomePage({ content }: { content: SiteContent }) {
  return (
    <>
      <JsonLd data={[organizationSchema(), softwareSchema(content), faqSchema(content.faq.groups)]} />
      <Hero content={content} />
      <HowItWorks content={content} />
      <Features content={content} />
      <Demo content={content} />
      <Setup content={content} />
      <Proof content={content} />
      <Pricing content={content} />
      <Faq content={content} />
      <FinalCta content={content} />
    </>
  );
}
