"use client";

import { config, monthlyPrice, quarterVsThreeMonths, type PlanId } from "@/config";
import { formatRub } from "@/lib/format";

export function Plans({
  value,
  onChange,
}: {
  value: PlanId;
  onChange: (plan: PlanId) => void;
}) {
  const quarter = quarterVsThreeMonths();
  const order: PlanId[] = ["quarter", "month", "year"];

  return (
    <div className="grid gap-3">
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
            <div className="mb-2 flex items-center justify-between gap-2">
              <div className="text-lg font-extrabold">{plan.title}</div>
              {"badge" in plan && plan.badge ? <span className="badge">{plan.badge}</span> : null}
            </div>
            <div className="money serif text-[32px] leading-none">{formatRub(config.prices[id])}</div>
            <div className="mt-2 text-sm text-[var(--muted)]">
              {formatRub(monthlyPrice(id))} в месяц · {plan.periodLabel}
            </div>
            <div className="mt-2 text-sm">{plan.hint}</div>
            {id === "quarter" ? (
              <div className="mt-2 text-sm font-semibold text-[var(--leaf)]">
                На {formatRub(quarter.save)} дешевле, чем три месяца по {formatRub(config.prices.month)}
              </div>
            ) : null}
            {id === "year" ? (
              <div className="mt-2 text-sm text-[var(--muted)]">
                Дешевле месяца в пересчёте, квартал при этом остаётся главным выбором на старт.
              </div>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
