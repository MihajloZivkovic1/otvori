import type { Metadata } from 'next';
import { ContactPage } from '@/components/pages/ContactPage';
import { getContent } from '@/content';
import { pageMetadata } from '@/lib/seo';

const content = getContent();

export const metadata: Metadata = pageMetadata(content, 'contact');

export default function Page() {
  return <ContactPage content={content} />;
}
