'use client';

import { ArrowRight, Check, Copy } from 'lucide-react';
import { useId, useRef, useState, type FormEvent } from 'react';
import type { SiteContent } from '@/content';
import { cn } from '@/lib/cn';
import { links, mailto } from '@/lib/site';

type FormCopy = SiteContent['pages']['contact']['form'];
type FieldName = 'name' | 'venue' | 'reach';

const REQUIRED: FieldName[] = ['name', 'venue', 'reach'];

/**
 * There is no backend: the form puts the answers into a ready e-mail (mailto). If `NEXT_PUBLIC_QUOTE_ENDPOINT` is
 * set at build time it POSTs JSON there instead. Either way the composed message is shown afterwards with a copy
 * button, so a phone without a mail app is not a dead end.
 */
export function ContactForm({ copy }: { copy: FormCopy }) {
  const formId = useId();
  const [errors, setErrors] = useState<Partial<Record<FieldName, boolean>>>({});
  const [sent, setSent] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const summaryRef = useRef<HTMLParagraphElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const value = (name: string) => String(data.get(name) ?? '').trim();

    const nextErrors: Partial<Record<FieldName, boolean>> = {};
    REQUIRED.forEach((name) => {
      if (!value(name)) nextErrors[name] = true;
    });
    setErrors(nextErrors);
    const firstInvalid = REQUIRED.find((name) => nextErrors[name]);
    if (firstInvalid) {
      form.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
      return;
    }

    const lines = [
      `${copy.topicLabel} ${value('topic')}`,
      `${copy.name}: ${value('name')}`,
      `${copy.venue}: ${value('venue')}`,
      value('city') && `${copy.city}: ${value('city')}`,
      value('tables') && `${copy.tables}: ${value('tables')}`,
      `${copy.reach}: ${value('reach')}`,
      value('message') && `\n${value('message')}`,
    ].filter(Boolean);
    const body = lines.join('\n');
    const subject = `${copy.mailSubject}: ${value('topic')} — ${value('venue')}`;

    if (links.quoteEndpoint) {
      try {
        await fetch(links.quoteEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ subject, body }),
        });
      } catch {
        window.location.href = mailto(subject, body);
      }
    } else {
      window.location.href = mailto(subject, body);
    }
    setSent(body);
    requestAnimationFrame(() => doneRef.current?.focus());
  };

  const copyMessage = async () => {
    if (!sent) return;
    try {
      await navigator.clipboard.writeText(sent);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      /* clipboard unavailable: the text is on screen and can be selected by hand */
    }
  };

  if (sent !== null) {
    return (
      <div ref={doneRef} tabIndex={-1} role="status" className="card p-6 outline-none sm:p-8">
        <span className="flex size-12 items-center justify-center rounded-full bg-ok text-white">
          <Check className="size-6" strokeWidth={3} aria-hidden="true" />
        </span>
        <h2 className="mt-5 text-[1.75rem]">{copy.sentTitle}</h2>
        <p className="mt-3 leading-relaxed text-ink-soft">
          {copy.sentText}{' '}
          <a href={`mailto:${links.email}`} className="font-semibold text-ink underline decoration-terra decoration-2 underline-offset-4">
            {links.email}
          </a>
          .
        </p>
        <pre className="mt-5 max-h-64 overflow-auto whitespace-pre-wrap rounded-xl bg-cream-deep p-4 font-sans text-[0.9375rem] leading-relaxed text-ink-soft">
          {sent}
        </pre>
        <button type="button" onClick={copyMessage} className="btn btn-outline mt-5">
          {copied ? <Check className="size-4" strokeWidth={3} aria-hidden="true" /> : <Copy className="size-4" strokeWidth={2.2} aria-hidden="true" />}
          <span aria-live="polite">{copied ? copy.copied : copy.copy}</span>
        </button>
      </div>
    );
  }

  const hasErrors = Object.values(errors).some(Boolean);
  const inputClass = (invalid?: boolean) =>
    cn(
      'mt-1.5 block min-h-12 w-full rounded-xl border-[1.5px] bg-paper px-3.5 py-2.5 text-base text-ink placeholder:text-muted/80',
      'transition-colors focus:border-ink focus:outline-none focus-visible:outline-[3px] focus-visible:outline-offset-2',
      invalid ? 'border-terra' : 'border-line-strong',
    );

  const field = (name: FieldName | 'city' | 'tables', label: string, options: { hint?: string; type?: string; inputMode?: 'numeric'; autoComplete?: string } = {}) => {
    const required = (REQUIRED as string[]).includes(name);
    const invalid = required && errors[name as FieldName];
    const inputId = `${formId}-${name}`;
    const describedBy = [options.hint ? `${inputId}-hint` : '', invalid ? `${inputId}-error` : ''].filter(Boolean).join(' ') || undefined;
    return (
      <div>
        <label htmlFor={inputId} className="text-[0.9375rem] font-semibold">
          {label}
          {required ? null : <span className="ml-1.5 font-normal text-muted">({copy.optional})</span>}
        </label>
        <input
          id={inputId}
          name={name}
          type={options.type ?? 'text'}
          inputMode={options.inputMode}
          autoComplete={options.autoComplete}
          required={required}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          className={inputClass(invalid)}
        />
        {options.hint ? (
          <p id={`${inputId}-hint`} className="mt-1 text-[0.875rem] text-muted">
            {options.hint}
          </p>
        ) : null}
        {invalid ? (
          <p id={`${inputId}-error`} className="mt-1 text-[0.875rem] font-semibold text-terra-ink">
            {copy.required}
          </p>
        ) : null}
      </div>
    );
  };

  return (
    <form noValidate onSubmit={onSubmit} aria-label={copy.legend} className="card p-6 sm:p-8">
      <fieldset>
        <legend className="text-[0.9375rem] font-semibold">{copy.topicLabel}</legend>
        <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          {copy.topics.map((topic, index) => (
            <label
              key={topic.value}
              className="flex min-h-12 cursor-pointer items-center gap-2.5 rounded-xl border-[1.5px] border-line-strong bg-paper px-3.5 text-[0.9375rem] font-medium transition-colors has-[:checked]:border-ink has-[:checked]:bg-ink has-[:checked]:text-cream has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink"
            >
              <input type="radio" name="topic" value={topic.value} defaultChecked={index === 0} className="sr-only" />
              {topic.label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        {field('name', copy.name, { autoComplete: 'name' })}
        {field('venue', copy.venue, { autoComplete: 'organization' })}
        {field('city', copy.city, { autoComplete: 'address-level2' })}
        {field('tables', copy.tables, { hint: copy.tablesHint, inputMode: 'numeric' })}
        <div className="sm:col-span-2">{field('reach', copy.reach, { hint: copy.reachHint })}</div>
        <div className="sm:col-span-2">
          <label htmlFor={`${formId}-message`} className="text-[0.9375rem] font-semibold">
            {copy.message}
            <span className="ml-1.5 font-normal text-muted">({copy.optional})</span>
          </label>
          <textarea id={`${formId}-message`} name="message" rows={4} placeholder={copy.messagePlaceholder} className={inputClass()} />
        </div>
      </div>

      <p ref={summaryRef} role="alert" className={cn('mt-5 text-[0.9375rem] font-semibold text-terra-ink', !hasErrors && 'hidden')}>
        {hasErrors ? copy.errorSummary : ''}
      </p>

      <button type="submit" className="btn btn-primary btn-lg mt-6 w-full sm:w-auto">
        <span>{copy.submit}</span>
        <ArrowRight className="btn-arrow size-[1.1em]" strokeWidth={2.4} aria-hidden="true" />
      </button>
    </form>
  );
}
