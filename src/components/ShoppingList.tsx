"use client";

import { useMemo, useState } from "react";
import { config, getStore, storePriceNote } from "@/config";
import { DeliveryCascade } from "@/components/DeliveryCascade";
import { savingsSnapshot } from "@/components/SavingsBanner";
import { Toast } from "@/components/Toast";
import { copyText } from "@/lib/clipboard";
import { shoppingMessage } from "@/lib/engine/shopping";
import { formatPercent, formatRub } from "@/lib/format";
import type { GeneratedMenu } from "@/lib/types";

const AISLE_ICON: Record<string, string> = {
  vegetables: "🥬",
  dairy: "🥛",
  meat: "🥩",
  grocery: "🌾",
  bread: "🍞",
  frozen: "❄️",
  other: "🧺",
};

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
  const [toast, setToast] = useState("");
  const store = getStore(menu.store);
  const note = menu.priceNote || storePriceNote(store.title);
  const savings = savingsSnapshot(menu);
  const text = useMemo(
    () => shoppingMessage(config.brandName, menu.budget, menu.total, menu.shopping, store.title, note),
    [menu, note, store.title],
  );

  async function copyList() {
    const ok = await copyText(text);
    if (!ok) {
      setToast("Не получилось скопировать. Выделите список вручную.");
      window.setTimeout(() => setToast(""), 2400);
      return;
    }
    setCopied(true);
    setToast("Список скопирован — можно вставить в Заметки или Telegram");
    window.setTimeout(() => {
      setCopied(false);
      setToast("");
    }, 2600);
  }

  return (
    <>
      <section className="savings-summary card">
        <p className="savings-banner-kicker">Список покупок</p>
        <div className="savings-summary-grid">
          <div>
            <span>Бюджет</span>
            <strong className="money">{formatRub(menu.budget)}</strong>
          </div>
          <div>
            <span>Корзина</span>
            <strong className="money">{formatRub(menu.total)}</strong>
          </div>
          <div className="savings-amber">
            <span>Экономия</span>
            <strong className="money">
              {formatRub(savings.totalSaved)} · {formatPercent(savings.percent)}
            </strong>
          </div>
        </div>
        {savings.pantrySave > 0 ? <p className="savings-summary-pantry">Уже есть дома: −{formatRub(savings.pantrySave)}</p> : null}
      </section>

      <button type="button" className="btn btn-secondary mt-3 w-full" onClick={copyList}>
        {copied ? "Скопировано" : "Скопировать список"}
      </button>
      <Toast text={toast} />

      <div className="aisle-stack mt-3">
        {menu.shopping.map((group) => (
          <section key={group.department} className="card aisle-card">
            <div className="aisle-head">
              <span>
                <i aria-hidden="true">{AISLE_ICON[group.department] ?? "🧺"}</i>
                {group.title}
              </span>
              <strong className="money">{formatRub(group.sum)}</strong>
            </div>
            <div className="aisle-items">
              {group.items.map((item) => {
                const atHome = item.fromPantryQty > 0 && item.qty <= 0;
                const checked = atHome || Boolean(checks[item.productId]);
                return (
                  <label key={item.productId} className={`aisle-item ${checked ? "is-checked" : ""}`}>
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={atHome}
                      onChange={(event) => onToggle(item.productId, event.target.checked)}
                    />
                    <span>
                      {item.name}
                      <small>{atHome ? "уже есть дома" : item.displayQty}</small>
                    </span>
                    <strong className="money">{atHome ? `−${formatRub(item.pantrySaved)}` : formatRub(item.price)}</strong>
                  </label>
                );
              })}
            </div>
          </section>
        ))}
      </div>
      <DeliveryCascade mode={menu.mode} />
    </>
  );
}
