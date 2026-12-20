"use client";

import { config, type PlanId } from "@/config";
import { formatRub } from "@/lib/format";

const PRICE_LABEL: Record<PlanId, string> = {
  month: `${formatRub(config.prices.month)} / мес`,
  quarter: `${formatRub(config.prices.quarter)} / 3 мес`,
  year: `${formatRub(config.prices.year)} / год`,
};

export function Plans({
  value,
  onChange,
}: {
  value: PlanId;
  onChange: (plan: PlanId) => void;
}) {
  const order: PlanId[] = ["month", "quarter", "year"];

  return (
    <div className="tariff-grid">
      {order.map((id) => {
        const plan = config.plans[id];
        const selected = value === id;
        return (
          <button
            key={id}
            type="button"
            className={`plan text-left ${id === "quarter" ? "featured" : ""} ${selected ? "ring-2 ring-[var(--accent)]" : ""}`}
            onClick={() => onChange(id)}
          >
            <div className="text-lg font-extrabold">{plan.title}</div>
            <div className="money serif mt-3 text-[28px] leading-none">{PRICE_LABEL[id]}</div>
          </button>
        );
      })}
    </div>
  );
}
