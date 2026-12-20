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
    <div className="tariff-grid">
      {ORDER.map((item) => {
        const plan = config.plans[item.id];
        return (
          <article key={item.id} className={`plan ${item.id === "quarter" ? "featured" : ""}`}>
            <div className="text-lg font-extrabold">{plan.title}</div>
            <div className="money serif mt-3 text-[30px] leading-none">{item.priceLabel}</div>
            <Link href="/checkout" className="btn btn-secondary mt-5 w-full">
              Выбрать
            </Link>
          </article>
        );
      })}
    </div>
  );
}
