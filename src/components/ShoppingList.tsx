"use client";

import { useMemo, useState } from "react";
import { config, getStore, storePriceNote } from "@/config";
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
    <section className="card p-4">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <h2 className="serif text-[26px] leading-tight">Список покупок</h2>
          <p className="muted mt-1 text-sm">По отделам · {store.title}. Домашние запасы уже вычтены, докупаем только недостающее.</p>
          <p className="muted mt-2 text-xs leading-5">{note}</p>
        </div>
        <div className="money whitespace-nowrap text-right text-lg font-extrabold">{formatRub(menu.total)}</div>
      </div>
      <button type="button" className="btn btn-secondary mb-4 w-full" onClick={share}>
        {copied ? "Список скопирован" : "Скопировать / отправить близким"}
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
                const checked = Boolean(checks[item.productId]);
                return (
                  <label
                    key={item.productId}
                    className={`flex items-center gap-3 rounded-2xl border border-[var(--line)] bg-white px-3 py-3 ${checked ? "opacity-55" : ""}`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(event) => onToggle(item.productId, event.target.checked)}
                    />
                    <span className={`flex-1 ${checked ? "line-through" : ""}`}>
                      {item.name}
                      {item.pleasant ? <span className="badge ml-2">вкусное</span> : null}
                      <span className="muted block text-sm">{item.displayQty}</span>
                    </span>
                    <span className="money font-bold">{formatRub(item.price)}</span>
                  </label>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
