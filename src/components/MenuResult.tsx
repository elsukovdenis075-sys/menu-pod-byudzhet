"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { getStore, type StoreId } from "@/config";
import { DishPhoto } from "@/components/DishPhoto";
import { Toast } from "@/components/Toast";
import { RecipeModal } from "@/components/RecipeModal";
import { SavingsBanner } from "@/components/SavingsBanner";
import { StorePicker } from "@/components/StorePicker";
import { menuPantryOptions } from "@/lib/engine/pantry";
import { formatRub } from "@/lib/format";
import { menuIntro } from "@/lib/intro";
import { MEAL_TITLES, type GeneratedMenu, type MealId, type MenuDish, type QuizAnswers } from "@/lib/types";
import { ShoppingList } from "./ShoppingList";

const DAY_SHORT = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

export function MenuResult({
  menu,
  checks,
  paid,
  pantry,
  quiz,
  onReplace,
  onToggle,
  onCheaper,
  onRebuild,
  onStore,
  onPantry,
}: {
  menu: GeneratedMenu;
  checks: Record<string, boolean>;
  paid: boolean;
  pantry: string[];
  quiz?: QuizAnswers | null;
  onReplace: (dayIndex: number, meal: MealId) => Promise<void>;
  onToggle: (productId: string, checked: boolean) => void;
  onCheaper?: () => Promise<void>;
  onRebuild?: () => Promise<boolean | void>;
  onStore?: (store: StoreId) => Promise<void>;
  onPantry?: (pantry: string[]) => Promise<void>;
}) {
  const [recipe, setRecipe] = useState<{ dish: MenuDish; dayName: string } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [storeBusy, setStoreBusy] = useState(false);
  const [rebuildBusy, setRebuildBusy] = useState(false);
  const [toast, setToast] = useState("");
  const [pantryOpen, setPantryOpen] = useState(false);
  const [showAllPantry, setShowAllPantry] = useState(false);
  const [activeDay, setActiveDay] = useState(menu.days[0]?.dayIndex ?? 0);
  const pantryOn = pantryOpen || pantry.length > 0;
  const store = getStore(menu.store);
  const pantryOptions = menuPantryOptions(menu);
  const visiblePantry = showAllPantry ? pantryOptions.all : pantryOptions.top;
  const selectedDay = useMemo(
    () => menu.days.find((day) => day.dayIndex === activeDay) ?? menu.days[0],
    [activeDay, menu.days],
  );


  async function togglePantryItem(id: string) {
    if (!onPantry) return;
    const next = pantry.includes(id) ? pantry.filter((item) => item !== id) : [...pantry, id];
    setPantryOpen(next.length > 0);
    await onPantry(next);
  }

  async function togglePantry(enabled: boolean) {
    setPantryOpen(enabled);
    if (!onPantry) return;
    if (!enabled) await onPantry([]);
  }

  async function swapDish(dayIndex: number, meal: MealId) {
    const key = `${dayIndex}-${meal}`;
    setBusy(key);
    await onReplace(dayIndex, meal);
    setBusy(null);
  }

  return (
    <>
      <SavingsBanner menu={menu} />
      <p className="menu-intro">{menuIntro(quiz, menu)}</p>
      <div className="result-grid">
        <aside className="result-aside">
          <section className="card p-5">
            <p className="muted text-sm">{menu.modeTitle}</p>
            <div className="money serif mt-1 text-[40px] leading-none">{formatRub(menu.total)}</div>
            <p className="mt-2 text-sm">из {formatRub(menu.budget)}</p>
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
              <p className="mt-3 text-sm font-bold text-[var(--leaf)]">Остаток {formatRub(menu.savings)}</p>
            )}
            {menu.showKbju ? (
              <p className="muted mt-3 text-sm">
                Белок {menu.avgProtein} г · {avgMacro(menu, "kcal")} ккал в день
              </p>
            ) : null}

            {onStore ? (
              <div className="mt-4">
                <p className="text-sm font-extrabold">Магазин</p>
                <div className="mt-2">
                  <StorePicker
                    compact
                    value={store.id}
                    disabled={storeBusy}
                    onChange={async (next) => {
                      if (next === store.id) return;
                      setStoreBusy(true);
                      await onStore(next);
                      setStoreBusy(false);
                    }}
                  />
                </div>
              </div>
            ) : (
              <p className="mt-3 text-sm font-bold">{store.title}</p>
            )}

            {onPantry ? (
              <div className="mt-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-extrabold">Что уже есть дома</p>
                  <button type="button" className={`chip ${pantryOn ? "on" : ""}`} onClick={() => togglePantry(!pantryOn)}>
                    {pantryOn ? "Учитываем" : "Не учитывать"}
                  </button>
                </div>
                {pantryOn ? (
                  <>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {visiblePantry.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          className={`chip ${pantry.includes(item.id) ? "on" : ""}`}
                          onClick={() => togglePantryItem(item.id)}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                    {pantryOptions.all.length > pantryOptions.top.length ? (
                      <button type="button" className="chip mt-2" onClick={() => setShowAllPantry((value) => !value)}>
                        {showAllPantry ? "Скрыть полный список" : `Показать все продукты из меню (${pantryOptions.all.length})`}
                      </button>
                    ) : null}
                  </>
                ) : null}
                {menu.pantrySavings > 0 ? (
                  <p className="mt-2 text-sm font-bold text-[var(--leaf)]">−{formatRub(menu.pantrySavings)} с чека</p>
                ) : null}
              </div>
            ) : null}

            <div className="mt-5 grid gap-2">
              {onRebuild ? (
                <button
                  type="button"
                  className="btn btn-secondary w-full"
                  disabled={rebuildBusy}
                  onClick={async () => {
                    setRebuildBusy(true);
                    const ok = await onRebuild();
                    setRebuildBusy(false);
                    if (ok !== false) {
                      setActiveDay(0);
                      setToast("Меню обновлено — собрана новая неделя");
                      window.setTimeout(() => setToast(""), 2600);
                    }
                  }}
                >
                  {rebuildBusy ? "Собираем…" : "Собрать новую неделю"}
                </button>
              ) : null}
              {paid ? (
                <Link href="/cabinet" className="btn w-full">
                  Личный кабинет
                </Link>
              ) : (
                <Link href="/checkout/" className="btn w-full">
                  Оформить подписку
                </Link>
              )}
            </div>
          </section>

          <div className="shopping-desktop">
            <ShoppingList menu={menu} checks={checks} onToggle={onToggle} />
          </div>
        </aside>

        <div className="grid gap-4 result-days">
          <div className="day-tabs" role="tablist" aria-label="Дни недели">
            {menu.days.map((day) => (
              <button
                key={day.dayIndex}
                type="button"
                role="tab"
                aria-selected={selectedDay?.dayIndex === day.dayIndex}
                className={`day-tab ${selectedDay?.dayIndex === day.dayIndex ? "on" : ""}`}
                onClick={() => setActiveDay(day.dayIndex)}
              >
                {DAY_SHORT[day.dayIndex] ?? day.dayName.slice(0, 2)}
              </button>
            ))}
          </div>

          {selectedDay ? (
            <section className="day-board">
              <div className="day-board-head">
                <h2 className="serif text-[24px]">{selectedDay.dayName}</h2>
                {menu.showKbju ? (
                  <p className="muted text-sm">
                    {dayMacro(menu, selectedDay.dayIndex, "kcal")} ккал · Б {dayMacro(menu, selectedDay.dayIndex, "protein")}
                  </p>
                ) : null}
              </div>
              <div className="dish-stack">
                {selectedDay.dishes.map((dish) => {
                  const key = `${selectedDay.dayIndex}-${dish.meal}`;
                  return (
                    <article key={key} className="dish-card">
                      <button
                        type="button"
                        className="dish-card-main"
                        onClick={() => setRecipe({ dish, dayName: selectedDay.dayName })}
                      >
                        <DishPhoto name={dish.name} groups={dish.baseGroups} />
                        <span>
                          <span className="dish-meal">{MEAL_TITLES[dish.meal]}</span>
                          <strong>{dish.name}</strong>
                          <small>
                            {dish.minutes} мин · {dish.kcal} ккал
                          </small>
                        </span>
                      </button>
                      <button
                        type="button"
                        className="meal-swap-btn"
                        disabled={busy === key}
                        aria-label={`Заменить блюдо ${dish.name}`}
                        onClick={() => swapDish(selectedDay.dayIndex, dish.meal)}
                      >
                        {busy === key ? "…" : "✕"}
                      </button>
                    </article>
                  );
                })}
              </div>
            </section>
          ) : null}

          <div className="shopping-mobile">
            <ShoppingList menu={menu} checks={checks} onToggle={onToggle} />
          </div>
        </div>
      </div>
      {recipe ? <RecipeModal dish={recipe.dish} dayName={recipe.dayName} onClose={() => setRecipe(null)} /> : null}
      <Toast text={toast} />
    </>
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
