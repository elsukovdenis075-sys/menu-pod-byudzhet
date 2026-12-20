"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { config, type StoreId } from "@/config";
import { saveClientQuiz } from "@/lib/client-store";
import { MENU_MODES, quizForMode } from "@/lib/modes";
import type { MenuModeId } from "@/lib/types";

const BUDGET_PRESETS = [2500, 4000, 5500, 7000];

export function HomeHero() {
  const router = useRouter();
  const [mode, setMode] = useState<MenuModeId>("family");
  const defaults = useMemo(() => quizForMode(mode), [mode]);
  const [budget, setBudget] = useState(defaults.budget);
  const [people, setPeople] = useState(defaults.adults + defaults.children);
  const [store, setStore] = useState<StoreId>(config.defaultStore);
  const [error, setError] = useState("");

  function chooseMode(next: MenuModeId) {
    const preset = quizForMode(next);
    setMode(next);
    setBudget(preset.budget);
    setPeople(preset.adults + preset.children);
    setError("");
  }

  function submit() {
    if (!(budget > 0)) {
      setError("Укажите бюджет на неделю.");
      return;
    }
    const quiz = {
      ...quizForMode(mode),
      adults: Math.max(1, people),
      children: 0,
      budget: Math.round(budget),
      store,
    };
    const saved = saveClientQuiz(quiz);
    if (!saved.ok) {
      setError(saved.error || "Не получилось сохранить.");
      return;
    }
    router.push("/building");
  }

  return (
    <section className="hero-grid">
      <div className="pt-2">
        <h1 className="serif text-[34px] leading-[1.12] md:text-[44px]">
          Рацион на неделю под ваш бюджет — с точным списком покупок
        </h1>
        <p className="muted mt-4 max-w-[34rem] text-[17px] leading-7">
          Укажите сумму и магазин: получите простое меню из обычных продуктов и перестанете переплачивать.
        </p>
        <ul className="mt-6 grid gap-3 text-[16px] leading-6">
          <li>Экономия на продуктах без спонтанных покупок</li>
          <li>Обычные продукты из Пятёрочки, Магнита и Чижика</li>
          <li>Вычитаем, что уже есть дома, и меняем блюда в 1 клик</li>
        </ul>
      </div>

      <form
        className="card p-5 md:p-6"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <p className="text-sm font-extrabold">Режим</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {MENU_MODES.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`chip ${item.id === mode ? "on" : ""}`}
              onClick={() => chooseMode(item.id)}
            >
              {item.title}
            </button>
          ))}
        </div>

        <label className="mt-5 block text-sm font-extrabold" htmlFor="budget">
          Бюджет на неделю
        </label>
        <input
          id="budget"
          inputMode="numeric"
          className="field money mt-2 text-[24px]"
          value={budget || ""}
          onChange={(event) => setBudget(Number(event.target.value.replace(/\s/g, "")) || 0)}
        />
        <div className="mt-2 flex flex-wrap gap-2">
          {BUDGET_PRESETS.map((value) => (
            <button
              key={value}
              type="button"
              className={`chip ${budget === value ? "on" : ""}`}
              onClick={() => setBudget(value)}
            >
              {value.toLocaleString("ru-RU")} ₽
            </button>
          ))}
        </div>

        <div className="mt-5 flex items-center justify-between rounded-2xl border border-[var(--line)] bg-white px-3 py-3">
          <span className="font-extrabold">Человек</span>
          <div className="flex items-center gap-3">
            <button type="button" className="chip" onClick={() => setPeople((value) => Math.max(1, value - 1))}>
              −
            </button>
            <span className="w-6 text-center text-xl font-extrabold">{people}</span>
            <button type="button" className="chip" onClick={() => setPeople((value) => Math.min(12, value + 1))}>
              +
            </button>
          </div>
        </div>

        <p className="mt-5 text-sm font-extrabold">Магазин</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {config.stores.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`chip ${store === item.id ? "on" : ""}`}
              onClick={() => setStore(item.id)}
            >
              {item.title}
            </button>
          ))}
        </div>

        {error ? <p className="mt-4 text-sm font-bold text-[var(--danger)]">{error}</p> : null}

        <button type="submit" className="btn mt-5 w-full">
          Собрать меню под мой бюджет
        </button>
      </form>
    </section>
  );
}
