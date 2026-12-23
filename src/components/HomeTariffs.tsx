"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { PromoField } from "@/components/PromoField";
import { config, discountedPrice, getPromo, type PlanId } from "@/config";
import { formatRub } from "@/lib/format";
import { botHref, checkoutHref, resolvePromo } from "@/lib/promo";

const ORDER: PlanId[] = ["month", "quarter", "year"];

function priceLabel(plan: PlanId, promo: string) {
  const price = discountedPrice(plan, promo);
  if (plan === "month") return `${formatRub(price)} / мес`;
  if (plan === "quarter") return `${formatRub(price)} / 3 мес`;
  return `${formatRub(price)} / год`;
}

export function HomeTariffs() {
  const searchParams = useSearchParams();
  const [promo, setPromo] = useState("");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- promo comes from URL or localStorage after mount
    setPromo(resolvePromo(searchParams.get("promo")));
  }, [searchParams]);

  const applied = getPromo(promo);

  return (
    <div>
      <div className="tariff-grid">
        {ORDER.map((id) => {
          const plan = config.plans[id];
          const discounted = discountedPrice(id, promo);
          return (
            <article key={id} className={`plan ${id === "quarter" ? "featured" : ""}`}>
              <div className="flex items-center justify-between gap-2">
                <div className="text-lg font-extrabold">{plan.title}</div>
                {"badge" in plan && plan.badge ? <span className="badge">{plan.badge}</span> : null}
              </div>
              <div className="money serif mt-3 text-[30px] leading-none">{priceLabel(id, promo)}</div>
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
              <Link href={checkoutHref(promo)} className="btn btn-secondary mt-5 w-full">
                Выбрать {discounted === 0 ? "бесплатно" : ""}
              </Link>
            </article>
          );
        })}
      </div>
      <div className="card mt-4 p-4">
        <PromoField key={promo || "empty"} value={promo} onApply={setPromo} />
        <p className="muted mt-3 text-sm">
          Промокод сохранится при оформлении и в{" "}
          <Link href={botHref(promo)}>боте</Link>.
        </p>
      </div>
    </div>
  );
}
