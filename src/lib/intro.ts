import { getStore } from "@/config";
import { formatRub } from "./format";
import { MODE_MAP } from "./modes";
import { dietFilterLabels, selectedDietFilters } from "./filters";
import { DIET_FILTERS, type GeneratedMenu, type QuizAnswers } from "./types";

const MODE_LOGIC: Record<QuizAnswers["mode"], string> = {
  family: "семейные порции и привычные домашние блюда",
  student: "быстрые сытные блюда на одного",
  athlete: "больше белка и понятное КБЖУ",
  senior: "мягкая кухня без тяжёлого жареного",
  economy: "максимально сытно при минимальной цене порции",
  gourmet: "домашние блюда ресторанного уровня из обычных продуктов",
  holiday: "праздничный стол: салаты, горячее, закуски и десерты без лишней суеты",
};

export function menuIntro(quiz: QuizAnswers | null | undefined, menu: GeneratedMenu): string {
  const mode = quiz?.mode ?? menu.mode;
  const people = (quiz?.adults ?? menu.adults) + (quiz?.children ?? menu.children);
  const store = getStore(quiz?.store ?? menu.store);
  const filters = quiz ? dietFilterLabels(selectedDietFilters(quiz)) : [];
  const covered = new Set(
    (quiz ? selectedDietFilters(quiz) : []).flatMap((id) => {
      const filter = DIET_FILTERS.find((item) => item.id === id);
      return filter ? [filter.label.toLowerCase(), ...filter.exclusions.map((item) => item.toLowerCase())] : [];
    }),
  );
  const extraExclusions = (quiz?.exclusions ?? []).filter((item) => !covered.has(item.toLowerCase()));
  const peopleLabel = people === 1 ? "1 человека" : `${people} человек`;
  const first = `«${MODE_MAP[mode].title}» · ${peopleLabel} · ${formatRub(menu.budget)} · ${store.title}`;
  const logic = MODE_LOGIC[mode];
  const logicText = `${logic.charAt(0).toUpperCase()}${logic.slice(1)}`;
  if (!filters.length && !extraExclusions.length) {
    return `${first}. ${logicText}.`;
  }
  const skipped = [...filters, ...extraExclusions].slice(0, 4).join(", ");
  return `${first}. Без: ${skipped}.`;
}
