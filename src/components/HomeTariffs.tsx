"use client";

import Link from "next/link";
import { config, type PlanId } from "@/config";
import { formatRub } from "@/lib/format";

const ORDER: { id: PlanId; priceLabel: string }[] = [
  { id: "month", priceLabel: `${formatRub(config.prices.month)} / мес` },
  { id: "quarter", priceLabel: `${formatRub(config.prices.quarter)} / 3 мес` },
  { id: "year", priceLabel: `${formatRub(config.prices.year)} / год` },
];

export function HomeTariffs() {
  return (
    <div>
      <div className="trial-note">
        Сначала можно попробовать сервис за <strong>{config.trial.label}</strong>. {config.trial.hint}
      </div>
      <div className="tariff-grid mt-4">
        {ORDER.map((item) => {
          const plan = config.plans[item.id];
          return (
            <article key={item.id} className={`plan ${item.id === "quarter" ? "featured" : ""}`}>
              <div className="flex items-center justify-between gap-2">
                <div className="text-lg font-extrabold">{plan.title}</div>
                {"badge" in plan && plan.badge ? <span className="badge">{plan.badge}</span> : null}
              </div>
              <div className="money serif mt-3 text-[30px] leading-none">{item.priceLabel}</div>
              {item.id !== "month" ? <p className="muted mt-2 text-sm">{plan.hint}</p> : <p className="muted mt-2 text-sm">После пробных 3 дней</p>}
              <Link href="/checkout" className="btn btn-secondary mt-5 w-full">
                Выбрать
              </Link>
            </article>
          );
        })}
      </div>
    </div>
  );
}
