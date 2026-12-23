"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { config, extraStores, quickStores, type StoreId } from "@/config";
import { StoreBadge } from "@/components/StoreBadge";
import { saveClientQuiz } from "@/lib/client-store";
import { applyDietFilters } from "@/lib/filters";
import { formatRub } from "@/lib/format";
import { MENU_MODES, quizForMode } from "@/lib/modes";
import { EMPTY_TASTE, type TastePrefs } from "@/lib/taste";
import { DIET_FILTERS, type DietFilterId, type MenuModeId } from "@/lib/types";
import { TasteDeck } from "@/components/TasteDeck";

const DEFAULT_PRESETS = [2500, 4000, 5500, 7000];
const HOLIDAY_PRESETS = [5500, 7500, 9500, 12000];
const GOURMET_PRESETS = [8000, 11000, 14000, 17000];

const MODE_ICON: Record<MenuModeId, string> = {
  family: "🏠",
  student: "⚡",
  athlete: "💪",
  senior: "🥣",
  economy: "₽",
  gourmet: "🍽️",
  holiday: "🎄",
};

const FILTER_ICON: Record<DietFilterId, string> = {
  lactose: "🥛",
  fish: "🐟",
  pork: "🥩",
  nuts: "🥜",
  gluten: "🌾",
  mushrooms: "🍄",
  spicy: "🌶️",
  eggs: "🥚",
  chicken: "🍗",
  beef: "🐄",
  onion_garlic: "🧅",
  citrus: "🍋",
  honey: "🍯",
  soy: "🫘",
  tomato: "🍅",
};

function presetsFor(mode: MenuModeId) {
  if (mode === "holiday") return HOLIDAY_PRESETS;
  if (mode === "gourmet") return GOURMET_PRESETS;
  return DEFAULT_PRESETS;
}

function budgetRange(mode: MenuModeId) {
  if (mode === "holiday") return { min: 4000, max: 16000 };
  if (mode === "gourmet") return { min: 6000, max: 20000 };
  if (mode === "student") return { min: 1500, max: 8000 };
  return { min: 2000, max: 14000 };
}

export function HomeHero() {
  const router = useRouter();
  const [mode, setMode] = useState<MenuModeId>("family");
  const defaults = useMemo(() => quizForMode(mode), [mode]);
  const [budget, setBudget] = useState(defaults.budget);
  const [people, setPeople] = useState(defaults.adults + defaults.children);
  const [store, setStore] = useState<StoreId>(config.defaultStore);
  const [moreStores, setMoreStores] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [filters, setFilters] = useState<DietFilterId[]>([]);
  const [tasteOpen, setTasteOpen] = useState(false);
  const [taste, setTaste] = useState<TastePrefs>(EMPTY_TASTE);
  const [error, setError] = useState("");
  const range = budgetRange(mode);
  const stores = moreStores ? [...quickStores(), ...extraStores()] : quickStores();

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
        ...taste,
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
    <section className="app-home">
      <div className="app-home-head">
        <p className="hero-kicker">Рацион на неделю</p>
        <h1 className="serif">Соберите меню под бюджет</h1>
      </div>

      <form
        className="app-stack"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <section className="card app-card">
          <div className="app-card-head">
            <h2>Режим</h2>
          </div>
          <div className="tile-grid tile-grid-modes">
            {MENU_MODES.map((item) => {
              const on = item.id === mode;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`select-tile ${on ? "on" : ""}`}
                  onClick={() => chooseMode(item.id)}
                >
                  {on ? <span className="tile-check">✓</span> : null}
                  <span className="tile-icon" aria-hidden="true">
                    {MODE_ICON[item.id]}
                  </span>
                  <span className="tile-title">{item.title}</span>
                  <span className="tile-sub">{item.short}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="card app-card" id="budget-card">
          <div className="app-card-head">
            <h2>Бюджет</h2>
            <div className="budget-readout money">{formatRub(budget)}</div>
          </div>
          <input
            className="budget-slider"
            type="range"
            min={range.min}
            max={range.max}
            step={100}
            value={Math.min(range.max, Math.max(range.min, budget || range.min))}
            onChange={(event) => setBudget(Number(event.target.value))}
            aria-label="Бюджет на неделю"
          />
          <div className="preset-row">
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
          <div className="people-row">
            <span>Человек</span>
            <div className="people-stepper">
              <button type="button" onClick={() => setPeople((value) => Math.max(1, value - 1))}>
                −
              </button>
              <strong>{people}</strong>
              <button type="button" onClick={() => setPeople((value) => Math.min(12, value + 1))}>
                +
              </button>
            </div>
          </div>
        </section>

        <section className="card app-card">
          <div className="app-card-head">
            <h2>Магазин</h2>
          </div>
          <div className="tile-grid tile-grid-stores">
            {stores.map((item) => {
              const on = store === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`select-tile store-tile ${on ? "on" : ""} ${item.id === "any" ? "store-tile-any" : ""}`}
                  onClick={() => setStore(item.id)}
                >
                  {on ? <span className="tile-check">✓</span> : null}
                  <StoreBadge storeId={item.id} />
                  <span className="tile-title">{item.title}</span>
                </button>
              );
            })}
          </div>
          <button type="button" className="chip mt-3" onClick={() => setMoreStores((value) => !value)}>
            {moreStores ? "Скрыть остальные сети" : "Ещё магазины"}
          </button>
        </section>

        <section className="card app-card">
          <button type="button" className="filter-toggle" onClick={() => setFiltersOpen((value) => !value)} aria-expanded={filtersOpen}>
            <span>Исключить продукты / аллергии</span>
            <span className="muted text-sm font-bold">{filtersOpen ? "Скрыть" : filters.length ? `${filters.length}` : "Открыть"}</span>
          </button>
          {filtersOpen ? (
            <div className="tile-grid tile-grid-filters mt-3">
              {DIET_FILTERS.map((item) => {
                const on = filters.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`select-tile ${on ? "on" : ""}`}
                    onClick={() => toggleFilter(item.id)}
                  >
                    {on ? <span className="tile-check">✓</span> : null}
                    <span className="tile-icon" aria-hidden="true">
                      {FILTER_ICON[item.id]}
                    </span>
                    <span className="tile-title">{item.label}</span>
                  </button>
                );
              })}
            </div>
          ) : null}
        </section>

        <button type="button" className="taste-trigger" onClick={() => setTasteOpen(true)}>
          ❤️ Выбрать любимые блюда (10 карточек)
          {taste.likedRecipeIds.length || taste.dislikedRecipeIds.length
            ? ` · ${taste.likedRecipeIds.length} нравится`
            : ""}
        </button>

        {error ? <p className="text-sm font-bold text-[var(--danger)]">{error}</p> : null}

        <div className="sticky-cta">
          <button type="submit" className="btn w-full">
            Собрать меню под мой бюджет
          </button>
        </div>
      </form>
      {tasteOpen ? (
        <TasteDeck
          mode={mode}
          onClose={() => setTasteOpen(false)}
          onDone={(prefs) => {
            setTaste(prefs);
            setTasteOpen(false);
          }}
        />
      ) : null}
    </section>
  );
}
