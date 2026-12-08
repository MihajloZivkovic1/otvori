import { ButtonLink } from '@/components/ui/ButtonLink';
import { getContent } from '@/content';

export default function NotFound() {
  const { notFound } = getContent().pages;
  return (
    <div className="container-page flex min-h-[80dvh] flex-col items-start justify-center pb-20 pt-[calc(var(--header-h)+3rem)]">
      <p className="font-display text-[5rem] leading-none text-terra/40">404</p>
      <h1 className="mt-4 text-[clamp(2rem,1.3rem+3.2vw,3.5rem)]">{notFound.title}</h1>
      <p className="lead mt-4 max-w-xl">{notFound.text}</p>
      <ButtonLink href="/" variant="outline" size="lg" arrow className="mt-8">
        {notFound.back}
      </ButtonLink>
    </div>
  );
}
