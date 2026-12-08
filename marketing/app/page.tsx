import { Demo } from '@/components/sections/Demo';
import { Features } from '@/components/sections/Features';
import { Hero } from '@/components/sections/Hero';
import { HowItWorks } from '@/components/sections/HowItWorks';
import { Proof } from '@/components/sections/Proof';
import { Setup } from '@/components/sections/Setup';
import { getContent } from '@/content';

export default function HomePage() {
  const content = getContent();
  return (
    <>
      <Hero content={content} />
      <HowItWorks content={content} />
      <Features content={content} />
      <Demo content={content} />
      <Setup content={content} />
      <Proof content={content} />
    </>
  );
}
