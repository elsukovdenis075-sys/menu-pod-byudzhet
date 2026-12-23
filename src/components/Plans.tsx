"use client";

import { config, discountedPrice, getPromo, type PlanId } from "@/config";
import { formatRub } from "@/lib/format";

function priceLabel(plan: PlanId, promo: string) {
  const price = discountedPrice(plan, promo);
  if (plan === "month") return `${formatRub(price)} / мес`;
  if (plan === "quarter") return `${formatRub(price)} / 3 мес`;
  return `${formatRub(price)} / год`;
}

export function Plans({
  value,
  onChange,
  promo = "",
}: {
  value: PlanId;
  onChange: (plan: PlanId) => void;
  promo?: string;
}) {
  const order: PlanId[] = ["month", "quarter", "year"];
  const applied = getPromo(promo);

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
            <div className="flex items-center justify-between gap-2">
              <div className="text-lg font-extrabold">{plan.title}</div>
              {"badge" in plan && plan.badge ? <span className="badge">{plan.badge}</span> : null}
            </div>
            <div className="money serif mt-3 text-[28px] leading-none">{priceLabel(id, promo)}</div>
            {applied ? (
              <p className="muted mt-2 text-sm">
                <s>{formatRub(config.prices[id])}</s> · {applied.label}
              </p>
            ) : id !== "month" ? (
              <p className="muted mt-2 text-sm">{plan.hint}</p>
            ) : (
              <p className="muted mt-2 text-sm">Оплата сразу за месяц</p>
            )}
            <p className="plan-savings mt-3">{plan.savings}</p>
          </button>
        );
      })}
    </div>
  );
}
