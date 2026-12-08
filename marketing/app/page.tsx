import { Features } from '@/components/sections/Features';
import { Hero } from '@/components/sections/Hero';
import { HowItWorks } from '@/components/sections/HowItWorks';
import { getContent } from '@/content';

export default function HomePage() {
  const content = getContent();
  return (
    <>
      <Hero content={content} />
      <HowItWorks content={content} />
      <Features content={content} />
    </>
  );
}
