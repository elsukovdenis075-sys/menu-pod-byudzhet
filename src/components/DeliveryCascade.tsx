"use client";

import { PARTNER_LINKS, partnerHref } from "@/config";
import type { MenuModeId } from "@/lib/types";

function secondaryOrder(mode: MenuModeId) {
  const healthy = mode === "gourmet" || mode === "athlete";
  return healthy ? [PARTNER_LINKS.vkusvill, PARTNER_LINKS.magnit] : [PARTNER_LINKS.magnit, PARTNER_LINKS.vkusvill];
}

export function DeliveryCascade({ mode }: { mode: MenuModeId }) {
  const secondary = secondaryOrder(mode);
  const kuper = PARTNER_LINKS.kuper;

  return (
    <section className="card delivery-card p-4">
      <h2 className="serif text-[22px] leading-tight">Заказать продукты</h2>
      <p className="muted mt-2 text-sm leading-6">{kuper.note}</p>
      <a href={partnerHref(kuper)} target="_blank" rel="noreferrer" className="btn mt-4 w-full">
        {kuper.button}
      </a>
      {kuper.promo ? <p className="muted mt-2 text-sm">Промокод: {kuper.promo}</p> : null}
      <p className="mt-4 text-sm font-extrabold">Уже заказывали в Купере?</p>
      <div className="delivery-secondary">
        {secondary.map((partner) => (
          <a key={partner.id} href={partnerHref(partner)} target="_blank" rel="noreferrer" className="btn btn-secondary delivery-secondary-btn w-full">
            <span className="delivery-secondary-title">{partner.button}</span>
            <span className="muted text-xs font-bold">{partner.note}</span>
          </a>
        ))}
      </div>
    </section>
  );
}
