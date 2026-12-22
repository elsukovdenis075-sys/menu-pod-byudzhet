"use client";

import { useMemo, useState } from "react";
import { config, getStore, storePriceNote } from "@/config";
import { DeliveryCascade } from "@/components/DeliveryCascade";
import { shoppingMessage } from "@/lib/engine/shopping";
import { formatRub } from "@/lib/format";
import type { GeneratedMenu } from "@/lib/types";

export function ShoppingList({
  menu,
  checks,
  onToggle,
}: {
  menu: GeneratedMenu;
  checks: Record<string, boolean>;
  onToggle: (productId: string, checked: boolean) => void;
}) {
  const [copied, setCopied] = useState(false);
  const store = getStore(menu.store);
  const note = menu.priceNote || storePriceNote(store.title);
  const text = useMemo(
    () => shoppingMessage(config.brandName, menu.budget, menu.total, menu.shopping, store.title, note),
    [menu, note, store.title],
  );

  async function share() {
    try {
      if (navigator.share) {
        await navigator.share({ title: `Список покупок — ${config.brandName}`, text });
      } else {
        await navigator.clipboard.writeText(text);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    }
  }

  return (
    <>
    <section className="card p-4">
      <div className="mb-3 flex items-start justify-between gap-3">
        <h2 className="serif text-[24px] leading-tight">Список покупок</h2>
        <div className="money whitespace-nowrap text-right text-lg font-extrabold">{formatRub(menu.total)}</div>
      </div>
      <button type="button" className="btn btn-secondary mb-4 w-full" onClick={share}>
        {copied ? "Скопировано" : "Скопировать список"}
      </button>
      <div className="grid gap-4">
        {menu.shopping.map((group) => (
          <div key={group.department}>
            <div className="mb-2 flex items-center justify-between text-sm font-extrabold">
              <span>{group.title}</span>
              <span className="money">{formatRub(group.sum)}</span>
            </div>
            <div className="grid gap-2">
              {group.items.map((item) => {
                const atHome = item.fromPantryQty > 0 && item.qty <= 0;
                const checked = atHome || Boolean(checks[item.productId]);
                return (
                  <label
                    key={item.productId}
                    className={`flex items-center gap-3 rounded-2xl border border-[var(--line)] bg-white px-3 py-3 ${checked ? "opacity-55" : ""}`}
                  >
                    <input
                      type="checkbox"
                      className="h-5 w-5"
                      checked={checked}
                      disabled={atHome}
                      onChange={(event) => onToggle(item.productId, event.target.checked)}
                    />
                    <span className={`flex-1 ${checked ? "line-through" : ""}`}>
                      {item.name}
                      <span className="muted block text-sm">{atHome ? "уже есть дома" : item.displayQty}</span>
                    </span>
                    <span className="money font-bold">{atHome ? `−${formatRub(item.pantrySaved)}` : formatRub(item.price)}</span>
                  </label>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
    <DeliveryCascade mode={menu.mode} />
    </>
  );
}
