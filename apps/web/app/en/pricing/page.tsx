import type { Metadata } from 'next';
import { PricingPage } from '@/components/pages/PricingPage';
import { getContent } from '@/content';
import { pageMetadata } from '@/lib/seo';

const content = getContent('en');

export const metadata: Metadata = pageMetadata(content, 'pricing');

export default function Page() {
  return <PricingPage content={content} />;
}
