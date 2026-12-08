import { Hero } from '@/components/sections/Hero';
import { getContent } from '@/content';

export default function HomePage() {
  const content = getContent();
  return (
    <>
      <Hero content={content} />
    </>
  );
}
