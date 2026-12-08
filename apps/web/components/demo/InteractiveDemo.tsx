'use client';

import { AnimatePresence, m } from 'framer-motion';
import { ArrowDown, ArrowRight, BellRing, Check, Flame, Leaf, Minus, Plus, ReceiptText, RotateCcw, Sparkles } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { PhoneFrame } from '@/components/ui/PhoneFrame';
import type { DemoItem, DemoLang, DemoMenu, ItemTag, SiteContent } from '@/content';
import { cn } from '@/lib/cn';
import { pluralForm } from '@/lib/plural';
import { formatRsd } from '@/lib/site';
import { DemoHints } from './DemoHints';

type OrderStatus = 'new' | 'accepted' | 'delivered';
type RequestType = 'call' | 'bill';

interface Order {
  id: number;
  number: number;
  lines: { name: string; quantity: number }[];
  total: number;
  status: OrderStatus;
}

interface ServiceRequest {
  id: number;
  type: RequestType;
  done: boolean;
}

interface InteractiveDemoProps {
  menu: DemoMenu;
  copy: SiteContent['demo'];
}

const EASE = [0.22, 0.8, 0.26, 1] as const;
const TAG_ICONS: Record<ItemTag, typeof Leaf> = { vegan: Leaf, spicy: Flame, new: Sparkles };
const TAG_TONES: Record<ItemTag, string> = {
  vegan: 'bg-ok-soft text-ok',
  spicy: 'bg-terra-soft text-terra-ink',
  new: 'bg-[#f3e2b3] text-[#6b4e0c]',
};

/**
 * A working miniature of the product: the guest's menu on the left, the waiter's phone on the right, joined by
 * plain React state. Everything is a real button — add, send, call the waiter, accept, deliver.
 */
export function InteractiveDemo({ menu, copy }: InteractiveDemoProps) {
  const [lang, setLang] = useState<DemoLang>('primary');
  const [categoryId, setCategoryId] = useState(menu.categories[0]?.id ?? '');
  const [cart, setCart] = useState<Record<string, number>>({});
  const [orders, setOrders] = useState<Order[]>([]);
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [trackedOrderId, setTrackedOrderId] = useState<number | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const nextId = useRef(1);
  const waiterRef = useRef<HTMLElement>(null);

  const ui = menu.ui[lang];
  const waiterUi = menu.ui.primary;
  const allItems = useMemo(() => menu.categories.flatMap((category) => category.items), [menu]);
  const category = menu.categories.find((entry) => entry.id === categoryId) ?? menu.categories[0];

  const cartLines = allItems.filter((item) => (cart[item.id] ?? 0) > 0);
  const cartCount = cartLines.reduce((sum, item) => sum + (cart[item.id] ?? 0), 0);
  const cartTotal = cartLines.reduce((sum, item) => sum + item.price * (cart[item.id] ?? 0), 0);
  const trackedOrder = orders.find((order) => order.id === trackedOrderId) ?? null;
  const openCall = (type: RequestType) => requests.some((request) => request.type === type && !request.done);

  const hintsDone: [boolean, boolean, boolean] = [
    cartCount > 0 || orders.length > 0,
    orders.length > 0,
    orders.some((order) => order.status !== 'new'),
  ];
  const hasActivity = orders.length > 0 || requests.length > 0 || cartCount > 0;

  const change = (item: DemoItem, delta: number) => {
    setCart((current) => {
      const quantity = Math.max(0, Math.min(9, (current[item.id] ?? 0) + delta));
      const next = { ...current };
      if (quantity === 0) delete next[item.id];
      else next[item.id] = quantity;
      return next;
    });
  };

  const send = () => {
    if (cartCount === 0) return;
    const id = nextId.current++;
    const order: Order = {
      id,
      number: menu.orderNumber + orders.length,
      lines: cartLines.map((item) => ({ name: item.name.primary, quantity: cart[item.id] ?? 0 })),
      total: cartTotal,
      status: 'new',
    };
    setOrders((current) => [order, ...current]);
    setCart({});
    setTrackedOrderId(id);
    setAnnouncement(`${copy.waiterLabel}: ${waiterUi.table} ${menu.tableNumber}, #${order.number}, ${copy.waiter.newBadge}.`);
  };

  const call = (type: RequestType) => {
    if (openCall(type)) return;
    const id = nextId.current++;
    setRequests((current) => [{ id, type, done: false }, ...current]);
    setAnnouncement(`${copy.waiterLabel}: ${type === 'call' ? copy.waiter.callTitle : copy.waiter.billTitle}, ${waiterUi.table} ${menu.tableNumber}.`);
  };

  const advance = (id: number) => {
    setOrders((current) =>
      current.map((order) =>
        order.id === id ? { ...order, status: order.status === 'new' ? 'accepted' : 'delivered' } : order,
      ),
    );
  };

  const reset = () => {
    setCart({});
    setOrders([]);
    setRequests([]);
    setTrackedOrderId(null);
    setAnnouncement('');
    setCategoryId(menu.categories[0]?.id ?? '');
  };

  const statusIndex = trackedOrder ? (['new', 'accepted', 'delivered'] as const).indexOf(trackedOrder.status) : 0;

  return (
    <div>
      <DemoHints hints={copy.hints} done={hintsDone} />
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>

      <div className="mt-8 grid items-start justify-items-center gap-x-6 gap-y-10 md:grid-cols-2">
        {/* ------------------------------------------------ guest */}
        <section aria-label={copy.guestLabel} className="w-full max-w-[21.25rem]">
          <h3 className="mb-3 text-center font-sans text-[0.8125rem] font-semibold uppercase tracking-[0.14em] text-on-green-muted">
            {copy.guestLabel}
          </h3>
          <PhoneFrame className="w-full ring-1 ring-white/15" screenClassName="aspect-auto h-[39.5rem]">
            <div className="absolute inset-0 flex flex-col bg-cream text-ink" style={{ ['--focus' as string]: 'var(--color-ink)' }}>
              {trackedOrder ? (
                <div className="flex h-full flex-col px-5 pb-5 pt-10">
                  <div className="flex flex-1 flex-col items-center justify-center text-center">
                    <m.span
                      key={trackedOrder.status}
                      className="flex size-16 items-center justify-center rounded-full bg-ok text-white"
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: 'spring', stiffness: 320, damping: 18 }}
                    >
                      <Check className="size-8" strokeWidth={3} aria-hidden="true" />
                    </m.span>
                    <p className="mt-4 font-display text-[1.6rem] leading-tight" role="status">
                      {trackedOrder.status === 'new' ? ui.sentTitle : trackedOrder.status === 'accepted' ? ui.acceptedTitle : ui.steps[2]}
                    </p>
                    <p className="mt-1.5 text-[15px] font-semibold text-terra-ink">
                      {ui.table} {menu.tableNumber} · #{trackedOrder.number}
                    </p>
                    <p className="mt-2 max-w-[15rem] text-[14px] leading-snug text-muted">
                      {trackedOrder.status === 'new' ? ui.sentText : ui.acceptedText}
                    </p>

                    <ol className="mt-6 flex w-full gap-1.5">
                      {ui.steps.map((step, index) => (
                        <li key={step} className="flex-1">
                          <span className={cn('block h-1.5 rounded-full transition-colors duration-500', index <= statusIndex ? 'bg-ok' : 'bg-line')} />
                          <span className={cn('mt-1.5 block text-[12px] font-medium', index <= statusIndex ? 'text-ok' : 'text-muted')}>{step}</span>
                        </li>
                      ))}
                    </ol>

                    <ul className="mt-6 w-full space-y-1 rounded-xl bg-paper p-3 text-left text-[14px] text-ink-soft">
                      {trackedOrder.lines.map((line) => (
                        <li key={line.name} className="flex justify-between gap-2">
                          <span className="truncate">
                            {line.quantity} × {line.name}
                          </span>
                        </li>
                      ))}
                      <li className="flex justify-between border-t border-dashed border-line-strong pt-1.5 font-semibold text-ink">
                        <span>{ui.total}</span>
                        <span>{formatRsd(trackedOrder.total)} RSD</span>
                      </li>
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => waiterRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
                    className="mb-2 flex min-h-11 items-center justify-center gap-2 rounded-xl text-[14px] font-semibold text-terra-ink md:hidden"
                  >
                    {copy.waiterLabel}
                    <ArrowDown className="size-4" strokeWidth={2.6} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setTrackedOrderId(null)}
                    className="flex min-h-12 items-center justify-center rounded-xl border-[1.5px] border-line-strong bg-paper text-[15px] font-semibold text-ink transition-transform active:scale-[0.98]"
                  >
                    {ui.orderAgain}
                  </button>
                </div>
              ) : (
                <>
                  <header className="px-4 pb-2 pt-9">
                    <div className="flex items-center gap-2.5">
                      <span aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-green font-display text-xl text-cream">
                        {menu.venueInitial}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-display text-[1.2rem] leading-tight">{menu.venue}</p>
                        <p className="truncate text-[13px] text-muted">{menu.tagline[lang]}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setLang((current) => (current === 'primary' ? 'alt' : 'primary'))}
                        aria-label={`${menu.ui.primary.langName} / ${menu.ui.alt.langName}`}
                        className="flex min-h-11 items-center rounded-xl border border-line-strong bg-paper px-2.5 text-[13px] font-bold"
                      >
                        <span className={lang === 'primary' ? 'text-ink' : 'text-muted'}>{menu.ui.primary.langName}</span>
                        <span className="px-1 text-line-strong">/</span>
                        <span className={lang === 'alt' ? 'text-ink' : 'text-muted'}>{menu.ui.alt.langName}</span>
                      </button>
                    </div>
                    <p className="mt-2.5 flex items-center gap-2 text-[13px] text-muted">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-terra-soft px-2.5 py-1 font-semibold text-terra-ink">
                        <span className="size-1.5 rounded-full bg-terra" />
                        {ui.table} {menu.tableNumber}
                      </span>
                      {ui.kitchenNote}
                    </p>
                  </header>

                  <div className="flex gap-1.5 overflow-x-auto border-b border-line px-4 pb-2.5 pt-1 [scrollbar-width:none]">
                    {menu.categories.map((entry) => {
                      const active = entry.id === category?.id;
                      return (
                        <button
                          key={entry.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setCategoryId(entry.id)}
                          className={cn(
                            'min-h-11 shrink-0 rounded-full px-3.5 text-[14px] font-semibold transition-colors',
                            active ? 'bg-green text-cream' : 'border border-line-strong text-ink-soft hover:border-ink',
                          )}
                        >
                          {entry.label[lang]}
                        </button>
                      );
                    })}
                  </div>

                  <ul className="min-h-0 flex-1 overflow-y-auto px-4">
                    {category?.items.map((item) => {
                      const quantity = cart[item.id] ?? 0;
                      const TagIcon = item.tag ? TAG_ICONS[item.tag] : null;
                      return (
                        <li
                          key={item.id}
                          className={cn('flex items-center gap-2 border-b border-line py-2.5 last:border-b-0', item.unavailable && 'opacity-55')}
                        >
                          <div className="min-w-0 flex-1">
                            <p className="font-display text-[1.0625rem] leading-snug">{item.name[lang]}</p>
                            <p className="truncate text-[13px] text-muted">{item.description[lang]}</p>
                            <p className="mt-1 flex flex-wrap items-center gap-1.5 text-[14px] font-semibold">
                              {formatRsd(item.price)} RSD
                              {item.allergens?.map((code) => (
                                <abbr
                                  key={code}
                                  title={ui.allergens[code]}
                                  className="flex size-5 items-center justify-center rounded-full bg-ink text-[11px] font-bold text-cream no-underline"
                                >
                                  {code}
                                </abbr>
                              ))}
                              {item.tag && TagIcon ? (
                                <span className={cn('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[12px]', TAG_TONES[item.tag])}>
                                  <TagIcon className="size-3" strokeWidth={2.6} aria-hidden="true" />
                                  {ui.tags[item.tag]}
                                </span>
                              ) : null}
                            </p>
                          </div>
                          {item.unavailable ? (
                            <span className="shrink-0 rounded-full bg-line px-2.5 py-1 text-[12px] font-semibold text-ink-soft">{ui.unavailable}</span>
                          ) : (
                            <div className="flex shrink-0 items-center">
                              {quantity > 0 ? (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => change(item, -1)}
                                    aria-label={`${ui.remove}: ${item.name[lang]}`}
                                    className="flex size-11 items-center justify-center rounded-full text-ink-soft transition-transform active:scale-90"
                                  >
                                    <span className="flex size-8 items-center justify-center rounded-full border border-line-strong bg-paper">
                                      <Minus className="size-4" strokeWidth={2.6} aria-hidden="true" />
                                    </span>
                                  </button>
                                  <span className="w-5 text-center text-[15px] font-bold" aria-hidden="true">
                                    {quantity}
                                  </span>
                                </>
                              ) : null}
                              <button
                                type="button"
                                onClick={() => change(item, 1)}
                                aria-label={`${ui.add}: ${item.name[lang]}${quantity > 0 ? ` (${quantity})` : ''}`}
                                className="flex size-11 items-center justify-center rounded-full transition-transform active:scale-90"
                              >
                                <span
                                  className={cn(
                                    'flex size-8 items-center justify-center rounded-full',
                                    quantity > 0 ? 'bg-terra text-white' : 'border border-terra/50 bg-paper text-terra-ink',
                                  )}
                                >
                                  <Plus className="size-4" strokeWidth={2.8} aria-hidden="true" />
                                </span>
                              </button>
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ul>

                  <div className="space-y-2 border-t border-line bg-paper/70 px-3 pb-3 pt-2.5">
                    <div className="grid grid-cols-2 gap-2">
                      {(['call', 'bill'] as const).map((type) => {
                        const waiting = openCall(type);
                        const Icon = type === 'call' ? BellRing : ReceiptText;
                        return (
                          <button
                            key={type}
                            type="button"
                            onClick={() => call(type)}
                            aria-disabled={waiting}
                            className={cn(
                              'flex min-h-11 items-center justify-center gap-1.5 rounded-xl border px-1.5 text-[13px] font-semibold transition-colors',
                              waiting ? 'border-transparent bg-ok-soft text-ok' : 'border-line-strong bg-paper text-ink active:scale-[0.98]',
                            )}
                          >
                            {waiting ? <Check className="size-4 shrink-0" strokeWidth={3} aria-hidden="true" /> : <Icon className="size-4 shrink-0 text-terra-ink" strokeWidth={2.2} aria-hidden="true" />}
                            <span className="truncate">{waiting ? ui.waiterNotified : type === 'call' ? ui.callWaiter : ui.bill}</span>
                          </button>
                        );
                      })}
                    </div>
                    <button
                      type="button"
                      onClick={send}
                      disabled={cartCount === 0}
                      className="flex min-h-14 w-full flex-col items-center justify-center rounded-xl bg-terra px-4 py-1.5 text-white shadow-[0_2px_0_var(--color-terra-deep)] transition-[transform,background-color,box-shadow] active:translate-y-0.5 active:shadow-none disabled:bg-line disabled:text-muted disabled:shadow-none"
                    >
                      <span className="text-[13px] font-medium leading-tight opacity-95">
                        {cartCount === 0 ? ui.emptyCart : `${cartCount} ${pluralForm(cartCount, ui.itemForms)} · ${formatRsd(cartTotal)} RSD`}
                      </span>
                      <span className="flex items-center gap-1.5 text-[16px] font-bold leading-tight">
                        {ui.send}
                        <ArrowRight className="size-4" strokeWidth={2.8} aria-hidden="true" />
                      </span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </PhoneFrame>
        </section>

        {/* ------------------------------------------------ waiter */}
        <section ref={waiterRef} aria-label={copy.waiterLabel} className="w-full max-w-[21.25rem] scroll-mt-24">
          <h3 className="mb-3 text-center font-sans text-[0.8125rem] font-semibold uppercase tracking-[0.14em] text-on-green-muted">
            {copy.waiterLabel}
          </h3>
          <PhoneFrame className="w-full ring-1 ring-white/15" screenClassName="aspect-auto h-[30rem] md:h-[39.5rem]">
            <div className="absolute inset-0 flex flex-col bg-cream-deep text-ink" style={{ ['--focus' as string]: 'var(--color-ink)' }}>
              <header className="flex items-center justify-between bg-green-deep px-4 pb-3 pt-9 text-on-green">
                <p className="font-display text-[1.2rem]">{copy.waiter.title}</p>
                <m.span
                  key={orders.length + requests.length}
                  className="relative flex size-9 items-center justify-center rounded-full bg-white/10"
                  animate={orders.length + requests.length > 0 ? { rotate: [0, -16, 14, -10, 6, 0] } : undefined}
                  transition={{ duration: 0.6 }}
                >
                  <BellRing className="size-[1.1rem]" strokeWidth={2.2} aria-hidden="true" />
                  {orders.filter((order) => order.status === 'new').length + requests.filter((request) => !request.done).length > 0 ? (
                    <span className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-terra text-[11px] font-bold text-white">
                      {orders.filter((order) => order.status === 'new').length + requests.filter((request) => !request.done).length}
                    </span>
                  ) : null}
                </m.span>
              </header>

              <ul className="min-h-0 flex-1 space-y-2.5 overflow-y-auto p-3">
                {orders.length === 0 && requests.length === 0 ? (
                  <li className="flex h-full flex-col items-center justify-center px-6 text-center">
                    <span className="flex size-12 items-center justify-center rounded-full bg-paper text-muted">
                      <BellRing className="size-5" strokeWidth={2} aria-hidden="true" />
                    </span>
                    <p className="mt-3 font-display text-[1.15rem]">{copy.waiter.empty}</p>
                    <p className="mt-1 text-[14px] leading-snug text-muted">{copy.waiter.emptyHint}</p>
                  </li>
                ) : null}

                <AnimatePresence initial={false}>
                  {requests.map((request) => (
                    <m.li
                      key={`request-${request.id}`}
                      initial={{ opacity: 0, y: -18, scale: 0.94 }}
                      animate={{ opacity: request.done ? 0.55 : 1, y: 0, scale: 1 }}
                      transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                      className="flex items-center gap-3 rounded-xl bg-paper p-3 shadow-card"
                    >
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-terra-soft text-terra-ink">
                        {request.type === 'call' ? <BellRing className="size-4" strokeWidth={2.2} aria-hidden="true" /> : <ReceiptText className="size-4" strokeWidth={2.2} aria-hidden="true" />}
                      </span>
                      <div className="min-w-0 flex-1 leading-tight">
                        <p className="text-[15px] font-semibold">
                          {waiterUi.table} {menu.tableNumber}
                        </p>
                        <p className="truncate text-[13px] text-muted">{request.type === 'call' ? copy.waiter.callTitle : copy.waiter.billTitle}</p>
                      </div>
                      {request.done ? (
                        <Check className="mr-2 size-5 text-ok" strokeWidth={3} aria-label={copy.waiter.done} />
                      ) : (
                        <button
                          type="button"
                          onClick={() => setRequests((current) => current.map((entry) => (entry.id === request.id ? { ...entry, done: true } : entry)))}
                          className="min-h-11 rounded-lg border border-line-strong px-3 text-[14px] font-semibold active:scale-95"
                        >
                          {copy.waiter.done}
                        </button>
                      )}
                    </m.li>
                  ))}

                  {orders.map((order) => (
                    <m.li
                      key={`order-${order.id}`}
                      initial={{ opacity: 0, y: -22, scale: 0.94 }}
                      animate={{ opacity: order.status === 'delivered' ? 0.6 : 1, y: 0, scale: 1 }}
                      transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                      className="rounded-xl bg-paper p-3.5 shadow-card"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-display text-[1.25rem] leading-none">
                          {waiterUi.table} {menu.tableNumber}
                          <span className="ml-2 font-sans text-[13px] font-medium text-muted">#{order.number}</span>
                        </p>
                        <span
                          className={cn(
                            'rounded-full px-2.5 py-1 text-[12px] font-bold',
                            order.status === 'new' && 'bg-terra-soft text-terra-ink',
                            order.status === 'accepted' && 'bg-ok-soft text-ok',
                            order.status === 'delivered' && 'bg-line text-ink-soft',
                          )}
                        >
                          {order.status === 'new' ? copy.waiter.newBadge : order.status === 'accepted' ? copy.waiter.acceptedBadge : copy.waiter.delivered}
                        </span>
                      </div>
                      <ul className="mt-2.5 space-y-0.5 border-t border-dashed border-line-strong pt-2.5 text-[14px] font-medium">
                        {order.lines.map((line) => (
                          <li key={line.name}>
                            {line.quantity} × {line.name}
                          </li>
                        ))}
                      </ul>
                      <p className="mt-1.5 text-[13px] text-muted">{formatRsd(order.total)} RSD · {copy.waiter.justNow}</p>
                      {order.status !== 'delivered' ? (
                        <button
                          type="button"
                          onClick={() => advance(order.id)}
                          className={cn(
                            'mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-lg text-[15px] font-semibold transition-transform active:scale-[0.98]',
                            order.status === 'new' ? 'bg-green text-cream' : 'border-[1.5px] border-green text-green',
                          )}
                        >
                          <Check className="size-4" strokeWidth={3} aria-hidden="true" />
                          {order.status === 'new' ? copy.waiter.accept : copy.waiter.deliver}
                        </button>
                      ) : null}
                    </m.li>
                  ))}
                </AnimatePresence>
              </ul>
            </div>
          </PhoneFrame>
        </section>
      </div>

      <div className="mt-4 flex h-11 justify-center">
        {hasActivity ? (
          <m.button
            type="button"
            onClick={reset}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="flex min-h-11 items-center gap-2 rounded-lg px-3 text-[14px] font-semibold text-on-green-muted hover:text-on-green"
          >
            <RotateCcw className="size-4" strokeWidth={2.4} aria-hidden="true" />
            {copy.waiter.reset}
          </m.button>
        ) : null}
      </div>
    </div>
  );
}
