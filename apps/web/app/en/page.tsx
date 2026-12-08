import type { Metadata } from 'next';
import { HomePage } from '@/components/pages/HomePage';
import { getContent } from '@/content';
import { pageMetadata } from '@/lib/seo';

const content = getContent('en');

export const metadata: Metadata = pageMetadata(content, 'home');

export default function Page() {
  return <HomePage content={content} />;
}
