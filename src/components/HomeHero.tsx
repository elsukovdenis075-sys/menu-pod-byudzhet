"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { config, type StoreId } from "@/config";
import { StorePicker } from "@/components/StorePicker";
import { saveClientQuiz } from "@/lib/client-store";
import { applyDietFilters } from "@/lib/filters";
import { MENU_MODES, quizForMode } from "@/lib/modes";
import { DIET_FILTERS, type DietFilterId, type MenuModeId } from "@/lib/types";

const DEFAULT_PRESETS = [2500, 4000, 5500, 7000];
const HOLIDAY_PRESETS = [5500, 7500, 9500, 12000];
const GOURMET_PRESETS = [8000, 11000, 14000, 17000];

function presetsFor(mode: MenuModeId) {
  if (mode === "holiday") return HOLIDAY_PRESETS;
  if (mode === "gourmet") return GOURMET_PRESETS;
  return DEFAULT_PRESETS;
}

export function HomeHero() {
  const router = useRouter();
  const [mode, setMode] = useState<MenuModeId>("family");
  const defaults = useMemo(() => quizForMode(mode), [mode]);
  const [budget, setBudget] = useState(defaults.budget);
  const [people, setPeople] = useState(defaults.adults + defaults.children);
  const [store, setStore] = useState<StoreId>(config.defaultStore);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [filters, setFilters] = useState<DietFilterId[]>([]);
  const [error, setError] = useState("");
  const regularModes = MENU_MODES.filter((item) => item.id !== "holiday");
  const holidayMode = MENU_MODES.find((item) => item.id === "holiday")!;

  function chooseMode(next: MenuModeId) {
    const preset = quizForMode(next);
    setMode(next);
    setBudget(preset.budget);
    setPeople(preset.adults + preset.children);
    if (next === "gourmet" || next === "holiday") setStore(preset.store);
    setError("");
  }

  function toggleFilter(id: DietFilterId) {
    setFilters((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  }

  function submit() {
    if (!(budget > 0)) {
      setError("Укажите бюджет на неделю.");
      return;
    }
    const quiz = applyDietFilters(
      {
        ...quizForMode(mode),
        adults: Math.max(1, people),
        children: 0,
        budget: Math.round(budget),
        store,
      },
      filters,
    );
    const saved = saveClientQuiz(quiz);
    if (!saved.ok) {
      setError(saved.error || "Не получилось сохранить.");
      return;
    }
    router.push("/building");
  }

  return (
    <section className="hero-grid">
      <div className="hero-copy">
        <div className="hero-kicker">Спокойный рацион без лишних трат</div>
        <h1 className="serif mt-4 text-[34px] leading-[1.12] md:text-[46px]">
          Рацион на неделю под ваш бюджет — с точным списком покупок
        </h1>
        <p className="muted mt-4 max-w-[34rem] text-[17px] leading-7">
          Укажите сумму и магазин: от максимальной экономии до блюд как в ресторане и новогоднего стола.
        </p>
        <ul className="hero-points">
          <li>Экономия на продуктах без спонтанных покупок</li>
          <li>Обычные продукты из Пятёрочки, Магнита, Перекрёстка и других сетей</li>
          <li>Вычитаем, что уже есть дома, учитываем исключения и меняем блюда в 1 клик</li>
        </ul>
      </div>

      <form
        className="card hero-panel p-5 md:p-6"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <p className="text-sm font-extrabold">Режим</p>
        <button
          type="button"
          className={`holiday-card mt-2 ${mode === "holiday" ? "on" : ""}`}
          onClick={() => chooseMode("holiday")}
        >
          <div className="flex items-center justify-between gap-3">
            <span className="font-extrabold">{holidayMode.title}</span>
            <span className={`text-xs font-bold ${mode === "holiday" ? "text-[#d7eadc]" : "text-[var(--muted)]"}`}>
              {holidayMode.short}
            </span>
          </div>
          <p className={`mt-1 text-sm ${mode === "holiday" ? "text-[#e7f5ec]" : "muted"}`}>{holidayMode.description}</p>
        </button>
        <div className="mode-grid mt-2">
          {regularModes.map((item) => (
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
          {presetsFor(mode).map((value) => (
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
        <div className="mt-2">
          <StorePicker value={store} onChange={setStore} />
        </div>

        <div className="mt-5">
          <button type="button" className="filter-toggle" onClick={() => setFiltersOpen((value) => !value)} aria-expanded={filtersOpen}>
            <span>Исключить продукты / аллергии</span>
            <span className="muted text-sm font-bold">{filtersOpen ? "Скрыть" : filters.length ? `${filters.length} выбрано` : "Открыть"}</span>
          </button>
          {filtersOpen ? (
            <div className="mt-2 flex flex-wrap gap-2">
              {DIET_FILTERS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`chip ${filters.includes(item.id) ? "on" : ""}`}
                  onClick={() => toggleFilter(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {error ? <p className="mt-4 text-sm font-bold text-[var(--danger)]">{error}</p> : null}

        <button type="submit" className="btn mt-5 w-full">
          Собрать меню под мой бюджет
        </button>
      </form>
    </section>
  );
}
