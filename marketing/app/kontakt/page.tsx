import { Check, Mail, MapPin } from 'lucide-react';
import type { Metadata } from 'next';
import { ContactForm } from '@/components/contact/ContactForm';
import { JsonLd } from '@/components/ui/JsonLd';
import { PageIntro } from '@/components/ui/PageIntro';
import { getContent } from '@/content';
import { breadcrumbSchema, organizationSchema, pageMetadata } from '@/lib/seo';
import { brand, links } from '@/lib/site';

const content = getContent();
const PATH = '/kontakt/';

export const metadata: Metadata = pageMetadata(content, content.meta.contact, PATH);

export default function ContactPage() {
  const page = content.pages.contact;
  return (
    <>
      <JsonLd data={[organizationSchema(), breadcrumbSchema(content.meta.siteName, page.eyebrow, PATH)]} />
      <PageIntro eyebrow={page.eyebrow} title={page.title} sub={page.sub} />
      <div className="container-page grid gap-10 pb-20 lg:grid-cols-[1.25fr_0.75fr] lg:gap-14 lg:pb-28">
        <ContactForm copy={page.form} />
        <aside className="lg:pt-2">
          <h2 className="text-[1.75rem]">{page.directTitle}</h2>
          <p className="mt-2 text-ink-soft">{page.directText}</p>
          <a
            href={`mailto:${links.email}`}
            className="mt-4 flex min-h-12 items-center gap-3 font-display text-[1.375rem] underline decoration-terra decoration-2 underline-offset-[6px]"
          >
            <Mail className="size-5 shrink-0 text-terra-ink" strokeWidth={2.2} aria-hidden="true" />
            {links.email}
          </a>
          <p className="mt-1 flex items-center gap-3 text-ink-soft">
            <MapPin className="size-5 shrink-0 text-terra-ink" strokeWidth={2.2} aria-hidden="true" />
            {brand.city}
          </p>
          <ul className="mt-8 space-y-3 border-t border-line pt-6">
            {page.promises.map((promise) => (
              <li key={promise} className="flex items-start gap-3 leading-relaxed text-ink-soft">
                <Check className="mt-1.5 size-4 shrink-0 text-ok" strokeWidth={3} aria-hidden="true" />
                {promise}
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </>
  );
}
