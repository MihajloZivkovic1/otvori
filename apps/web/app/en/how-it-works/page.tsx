import type { Metadata } from 'next';
import { HowPage } from '@/components/pages/HowPage';
import { getContent } from '@/content';
import { pageMetadata } from '@/lib/seo';

const content = getContent('en');

export const metadata: Metadata = pageMetadata(content, 'how');

export default function Page() {
  return <HowPage content={content} />;
}
