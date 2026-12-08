'use client';

import { useEffect, useState } from 'react';
import { Mark } from '@/components/brand/Mark';
import { cardModel, qrPath, type CardModel } from '@/lib/qr-card';

const PRINT_CSS = `
@page { size: 90mm 90mm; margin: 0; }
html, body { background: #fff; margin: 0; }
@media print {
  body { width: 90mm; height: 90mm; overflow: hidden; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .screen-only { display: none !important; }
}`;

export function QrCard() {
  // The query string only exists in the browser (the page is a static file), so the card fills in after mount.
  const [card, setCard] = useState<CardModel | null>(null);

  useEffect(() => {
    const model = cardModel(new URLSearchParams(window.location.search));
    document.title = model.title;
    document.documentElement.lang = model.htmlLang;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one read of the URL after hydration
    setCard(model);
  }, []);

  const qr = card && !card.qrImage && card.qrData ? qrPath(card.qrData) : null;

  return (
    <>
      <style>{PRINT_CSS}</style>
      <div className="screen-only flex flex-col items-center gap-4 p-6 text-center text-sm text-muted">
        <p>{card?.note}</p>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => window.print()}>
          {card?.printLabel ?? 'Print'}
        </button>
      </div>
      <div className="flex justify-center print:block">
        <div
          data-card=""
          className="relative flex h-[90mm] w-[90mm] flex-col items-center justify-between overflow-hidden border-l-[1.2mm] border-terra bg-white p-[6mm] pl-[7mm] text-ink shadow-[0_1px_2px_rgba(0,0,0,.08)] print:shadow-none"
        >
          <div className="flex w-full items-center justify-between">
            <span className="inline-flex items-center gap-[1.6mm] text-terra-ink">
              <Mark size={20} />
              <span className="font-display text-[17px] leading-none tracking-[-0.02em]">otvori</span>
            </span>
            <span
              className={
                card?.logo
                  ? 'grid size-[12mm] place-items-center overflow-hidden rounded-full'
                  : 'grid size-[12mm] place-items-center overflow-hidden rounded-full border-[1.5px] border-dashed border-line-strong px-[1.5mm] text-center text-[7px] font-semibold leading-[1.2] tracking-[0.06em] text-muted'
              }
            >
              {card?.logo ? <img src={card.logo} alt="" width={45} height={45} className="size-full object-cover" /> : card?.logoPlaceholder}
            </span>
          </div>
          <div className="size-[44mm]">
            {card?.qrImage ? <img src={card.qrImage} alt="QR" className="size-full" /> : null}
            {qr ? (
              <svg viewBox={`0 0 ${qr.size} ${qr.size}`} width="100%" height="100%" shapeRendering="crispEdges" role="img" aria-label="QR">
                <path d={qr.d} fill="#1f1a15" />
              </svg>
            ) : null}
          </div>
          <div className="flex flex-col items-center gap-[1.4mm]">
            <span className="font-display text-[24px] leading-none">{card?.tableLabel}</span>
            <span className="text-[10px] font-medium tracking-[0.03em] text-muted">{card?.tagline}</span>
            <span className="text-[8px] font-medium tracking-[0.04em] text-muted">{card?.shortUrl}</span>
          </div>
        </div>
      </div>
    </>
  );
}
