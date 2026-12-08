import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { SiteShell } from '@/components/layout/SiteShell';
import { getContent } from '@/content';
import { rootMetadata } from '@/lib/seo';
import '../globals.css';

const content = getContent('en');

export const metadata: Metadata = rootMetadata(content);

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#f6efe3' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return <SiteShell content={content}>{children}</SiteShell>;
}
