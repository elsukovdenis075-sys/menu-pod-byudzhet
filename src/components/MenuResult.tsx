"use client";

import { useState } from "react";
import { config, getStore, storePriceNote, type StoreId } from "@/config";
import { formatRub } from "@/lib/format";
import { MEAL_TITLES, type GeneratedMenu, type MealId } from "@/lib/types";
import { ShoppingList } from "./ShoppingList";

export function MenuResult({
  menu,
  checks,
  paid,
  onReplace,
  onToggle,
  onCheaper,
  onStore,
}: {
  menu: GeneratedMenu;
  checks: Record<string, boolean>;
  paid: boolean;
  onReplace: (dayIndex: number, meal: MealId) => Promise<void>;
  onToggle: (productId: string, checked: boolean) => void;
  onCheaper?: () => Promise<void>;
  onStore?: (store: StoreId) => Promise<void>;
}) {
  const [open, setOpen] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [storeBusy, setStoreBusy] = useState(false);
  const store = getStore(menu.store);
  const note = menu.priceNote || storePriceNote(store.title);

  return (
    <div className="grid gap-4">
      <section className="card p-5">
        <p className="muted text-sm">{menu.modeTitle || "Меню на неделю"} · список покупок</p>
        <div className="money serif mt-1 text-[44px] leading-none">{formatRub(menu.total)}</div>
        <p className="mt-2 text-sm">из бюджета {formatRub(menu.budget)}</p>
        {onStore ? (
          <div className="mt-4">
            <p className="text-sm font-extrabold">Сеть магазинов</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {config.stores.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`chip ${store.id === item.id ? "on" : ""}`}
                  disabled={storeBusy}
                  onClick={async () => {
                    if (item.id === store.id) return;
                    setStoreBusy(true);
                    await onStore(item.id);
                    setStoreBusy(false);
                  }}
                >
                  {item.title}
                </button>
              ))}
            </div>
            <p className="muted mt-2 text-sm">{storeBusy ? "Пересчитываем чек…" : store.description}</p>
          </div>
        ) : (
          <p className="mt-3 text-sm font-bold">Магазин: {store.title}</p>
        )}
        <p className="muted mt-3 text-xs leading-5">{note}</p>
        {menu.showKbju ? (
          <div className="mt-4 rounded-2xl bg-[var(--gold-soft)] p-3">
            <div className="text-sm font-extrabold">КБЖУ на день, в среднем</div>
            <div className="mt-2 grid grid-cols-4 gap-2 text-center text-sm">
              <div>
                <div className="font-extrabold">{avgMacro(menu, "kcal")}</div>
                <div className="muted text-xs">ккал</div>
              </div>
              <div>
                <div className="font-extrabold">{menu.avgProtein || avgMacro(menu, "protein")} г</div>
                <div className="muted text-xs">белки</div>
              </div>
              <div>
                <div className="font-extrabold">{avgMacro(menu, "fat")} г</div>
                <div className="muted text-xs">жиры</div>
              </div>
              <div>
                <div className="font-extrabold">{avgMacro(menu, "carbs")} г</div>
                <div className="muted text-xs">углеводы</div>
              </div>
            </div>
          </div>
        ) : null}
        {menu.overBudget ? (
          <div className="mt-4 rounded-2xl bg-[#fdecea] p-3 text-[var(--danger)]">
            <strong>Не уложились.</strong> Разница {formatRub(menu.overAmount)}.
            {onCheaper ? (
              <button type="button" className="btn mt-3 w-full" onClick={() => onCheaper()}>
                Пересобрать дешевле
              </button>
            ) : null}
          </div>
        ) : (
          <div className="mt-4 rounded-2xl bg-[var(--leaf-soft)] p-3">
            <div className="text-sm font-bold text-[var(--leaf)]">Экономия за неделю</div>
            <div className="money serif text-[32px] text-[var(--leaf)]">{formatRub(menu.savings)}</div>
            <div className="mt-2 text-sm">
              За месяц это около <strong>{formatRub(menu.monthlySavings)}</strong> — рядом с подпиской{" "}
              {formatRub(config.prices.month)}.
            </div>
          </div>
        )}
        {menu.pantrySavings > 0 ? (
          <div className="mt-3 rounded-2xl bg-[var(--gold-soft)] p-3 font-bold">
            Дома уже есть → −{formatRub(menu.pantrySavings)} с чека
          </div>
        ) : null}
        {menu.pleasant.length ? (
          <div className="mt-3 rounded-2xl border border-[var(--line)] p-3">
            <div className="text-sm font-extrabold">Влезло из вкусного</div>
            <div className="mt-2 grid gap-2">
              {menu.pleasant.map((item) => (
                <div key={item.productId}>
                  <div className="font-bold">{item.name}</div>
                  <div className="muted text-sm">{item.note}</div>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </section>

      {menu.days.map((day) => (
        <section key={day.dayIndex} className="card p-4">
          <h2 className="serif mb-1 text-[24px]">{day.dayName}</h2>
          {menu.showKbju ? (
            <p className="muted mb-3 text-sm">
              {dayMacro(menu, day.dayIndex, "kcal")} ккал · Б {dayMacro(menu, day.dayIndex, "protein")} · Ж {dayMacro(menu, day.dayIndex, "fat")} · У {dayMacro(menu, day.dayIndex, "carbs")}
            </p>
          ) : (
            <div className="mb-3" />
          )}
          <div className="grid gap-3">
            {day.dishes.map((dish) => {
              const key = `${day.dayIndex}-${dish.meal}`;
              const expanded = open === key;
              return (
                <article key={key} className="rounded-2xl border border-[var(--line)] bg-white p-3">
                  <div className="text-xs font-extrabold uppercase tracking-wide text-[var(--accent)]">
                    {MEAL_TITLES[dish.meal]}
                  </div>
                  <button type="button" className="mt-1 w-full text-left" onClick={() => setOpen(expanded ? null : key)}>
                    <div className="text-lg font-extrabold">{dish.name}</div>
                    <div className="muted text-sm">{dish.description}</div>
                    <div className="mt-1 text-sm">
                      {dish.minutes} мин · {dish.portionsLabel}
                    </div>
                    {menu.showKbju ? (
                      <div className="mt-1 text-sm font-bold">
                        {dish.kcal} ккал · Б {dish.protein ?? 0} · Ж {dish.fat ?? 0} · У {dish.carbs ?? 0}
                      </div>
                    ) : null}
                  </button>
                  {expanded ? (
                    <div className="mt-3 text-sm">
                      <div className="font-bold">Ингредиенты</div>
                      <ul className="mt-1 grid gap-1">
                        {dish.ingredients.map((item) => (
                          <li key={item.productId}>
                            {item.name} — {item.displayQty}
                          </li>
                        ))}
                      </ul>
                      <div className="mt-3 font-bold">Как готовить</div>
                      <ol className="mt-1 grid gap-1 pl-4">
                        {dish.steps.map((step) => (
                          <li key={step}>{step}</li>
                        ))}
                      </ol>
                    </div>
                  ) : null}
                  <button
                    type="button"
                    className="btn btn-secondary mt-3 w-full"
                    disabled={busy === key}
                    onClick={async () => {
                      setBusy(key);
                      await onReplace(day.dayIndex, dish.meal);
                      setBusy(null);
                    }}
                  >
                    {busy === key ? "Подбираем замену…" : "Заменить блюдо"}
                  </button>
                </article>
              );
            })}
          </div>
        </section>
      ))}

      <ShoppingList menu={menu} checks={checks} onToggle={onToggle} />

      {!paid ? (
        <p className="muted text-center text-sm">
          Полный результат уже перед вами. Чтобы сохранить меню и получать обновления, оформите подписку — регистрация не нужна.
        </p>
      ) : null}
    </div>
  );
}

function avgMacro(menu: GeneratedMenu, key: "kcal" | "protein" | "fat" | "carbs"): number {
  const days = menu.dayMacros ?? [];
  if (!days.length) return 0;
  return Math.round(days.reduce((sum, day) => sum + (day[key] || 0), 0) / days.length);
}

function dayMacro(menu: GeneratedMenu, dayIndex: number, key: "kcal" | "protein" | "fat" | "carbs"): number {
  return menu.dayMacros?.find((day) => day.dayIndex === dayIndex)?.[key] ?? 0;
}
