'use client';

import { AnimatePresence, m } from 'framer-motion';
import { Check } from 'lucide-react';
import { useRef, useState, type KeyboardEvent } from 'react';
import { AnimatedNumber } from '@/components/ui/AnimatedNumber';
import { ButtonLink } from '@/components/ui/ButtonLink';
import type { SiteContent } from '@/content';
import { cn } from '@/lib/cn';
import { formatRsd, links, pricing as prices, type BillingPeriod } from '@/lib/site';

interface PricingPlansProps {
  copy: SiteContent['pricing'];
  cta: string;
  /** h3 under the landing page's section heading, h2 on /cene where the page h1 is the only heading above. */
  planHeading?: 'h2' | 'h3';
}

const PERIODS: BillingPeriod[] = ['monthly', 'yearly'];

export function PricingPlans({ copy, cta, planHeading: PlanHeading = 'h3' }: PricingPlansProps) {
  const [period, setPeriod] = useState<BillingPeriod>('monthly');
  const radios = useRef<Array<HTMLButtonElement | null>>([]);
  const yearly = period === 'yearly';
  const unit = yearly ? copy.perYear : copy.perMonth;

  // Radio group keyboard pattern: arrows move the selection, only the selected option is in the tab order.
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    const next: BillingPeriod = yearly ? 'monthly' : 'yearly';
    setPeriod(next);
    radios.current[PERIODS.indexOf(next)]?.focus();
  };

  const saving = (plan: 'starter' | 'pro') => prices[plan].monthly * 12 - prices[plan].yearly;
  const extraVenue = copy.plans.pro.extraVenue[period].replace('{price}', formatRsd(prices.pro.extraVenue[period]));

  return (
    <div>
      <div className="flex justify-center">
        <div
          role="radiogroup"
          aria-label={copy.toggleLabel}
          onKeyDown={onKeyDown}
          className="relative inline-grid grid-cols-2 rounded-2xl border border-line-strong bg-paper p-1 shadow-card"
        >
          <span
            aria-hidden="true"
            className={cn(
              'absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-xl bg-ink transition-transform duration-300 ease-[cubic-bezier(0.22,0.8,0.26,1)]',
              yearly && 'translate-x-full',
            )}
          />
          {PERIODS.map((option, index) => {
            const checked = period === option;
            return (
              <button
                key={option}
                ref={(node) => {
                  radios.current[index] = node;
                }}
                type="button"
                role="radio"
                aria-checked={checked}
                tabIndex={checked ? 0 : -1}
                onClick={() => setPeriod(option)}
                className={cn(
                  'relative z-10 flex min-h-12 flex-col items-center justify-center rounded-xl px-4 text-[0.9375rem] font-semibold transition-colors duration-300 xs:px-6',
                  checked ? 'text-cream' : 'text-ink-soft hover:text-ink',
                )}
              >
                {option === 'monthly' ? copy.monthly : copy.yearly}
                {option === 'yearly' ? (
                  <span className={cn('text-[0.75rem] font-bold leading-tight transition-colors duration-300', checked ? 'text-gold' : 'text-terra-ink')}>
                    {copy.yearlyBadge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      {/* Announces the prices after a switch; the animated digits themselves are not read out. */}
      <p aria-live="polite" className="sr-only">
        {copy.plans.starter.name} {formatRsd(prices.starter[period])} {unit}. {copy.plans.pro.name} {formatRsd(prices.pro[period])} {unit}.
      </p>

      <ul data-own-cta="" className="mx-auto mt-10 grid max-w-4xl gap-6 md:grid-cols-2 md:items-stretch">
        {/* Starter */}
        <li className="card flex flex-col p-7 sm:p-8">
          <PlanHeading className="text-[1.75rem]">{copy.plans.starter.name}</PlanHeading>
          <p className="mt-1 text-ink-soft">{copy.plans.starter.forWho}</p>
          <p className="mt-6 flex flex-wrap items-baseline gap-x-2">
            <AnimatedNumber value={prices.starter[period]} className="font-display text-[3.25rem] font-semibold leading-none tracking-tight" />
            <span className="text-[0.9375rem] font-medium text-muted">{unit}</span>
          </p>
          <div className="mt-2 h-6 text-[0.9375rem] font-semibold text-ok">
            <AnimatePresence>
              {yearly ? (
                <m.p key="saving" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                  {copy.yearlySaving.replace('{amount}', formatRsd(saving('starter')))}
                </m.p>
              ) : null}
            </AnimatePresence>
          </div>
          <ButtonLink href={links.register} variant="outline" className="mt-5 w-full" data-cta="pricing-starter">
            {cta}
          </ButtonLink>
          <ul className="mt-7 space-y-3 border-t border-line pt-6">
            {copy.plans.starter.features.map((feature) => (
              <li key={feature} className="flex items-start gap-3">
                <Check className="mt-1 size-4 shrink-0 text-ok" strokeWidth={3} aria-hidden="true" />
                {feature}
              </li>
            ))}
          </ul>
        </li>

        {/* Pro — the recommended plan: dark card, the one terracotta button */}
        <li className="on-dark relative flex flex-col rounded-[var(--radius-card)] bg-green p-7 text-on-green shadow-lift max-md:mt-3 sm:p-8 md:-my-3">
          <p className="absolute -top-3.5 left-7 rounded-full bg-gold px-3.5 py-1 text-[0.8125rem] font-bold uppercase tracking-wider text-green-deep sm:left-8">
            {copy.popular}
          </p>
          <PlanHeading className="text-[1.75rem] md:mt-3">{copy.plans.pro.name}</PlanHeading>
          <p className="mt-1 text-on-green-muted">{copy.plans.pro.forWho}</p>
          <p className="mt-6 flex flex-wrap items-baseline gap-x-2">
            <AnimatedNumber value={prices.pro[period]} className="font-display text-[3.25rem] font-semibold leading-none tracking-tight" />
            <span className="text-[0.9375rem] font-medium text-on-green-muted">{unit}</span>
          </p>
          <div className="mt-2 h-6 text-[0.9375rem] font-semibold text-gold">
            <AnimatePresence>
              {yearly ? (
                <m.p key="saving" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                  {copy.yearlySaving.replace('{amount}', formatRsd(saving('pro')))}
                </m.p>
              ) : null}
            </AnimatePresence>
          </div>
          <ButtonLink href={links.register} arrow className="mt-5 w-full" data-cta="pricing-pro">
            {cta}
          </ButtonLink>
          <div className="mt-7 border-t border-on-green/15 pt-6">
            <p className="text-[0.9375rem] font-semibold text-on-green-muted">{copy.plans.pro.inherits}</p>
            <ul className="mt-3 space-y-3">
              {copy.plans.pro.features.map((feature, index) => (
                <li key={feature} className="flex items-start gap-3">
                  <Check className="mt-1 size-4 shrink-0 text-gold" strokeWidth={3} aria-hidden="true" />
                  <span>
                    {feature}
                    {index === 0 ? <span className="block text-[0.875rem] text-on-green-muted">{extraVenue}</span> : null}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </li>
      </ul>
    </div>
  );
}
