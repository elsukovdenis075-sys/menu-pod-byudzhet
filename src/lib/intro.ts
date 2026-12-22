import { getStore } from "@/config";
import { formatRub } from "./format";
import { MODE_MAP } from "./modes";
import { dietFilterLabels, selectedDietFilters } from "./filters";
import type { GeneratedMenu, QuizAnswers } from "./types";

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
  const extraExclusions = (quiz?.exclusions ?? []).filter(
    (item) => !filters.some((label) => label.toLowerCase().includes(item.toLowerCase()) || item.toLowerCase().includes(label.toLowerCase().split(" ")[0])),
  );
  const peopleLabel = people === 1 ? "1 человека" : `${people} человек`;
  const first = `Собрали «${MODE_MAP[mode].title}» на ${peopleLabel} в пределах ${formatRub(menu.budget)} в магазине «${store.title}»: ${MODE_LOGIC[mode]}.`;
  if (!filters.length && !extraExclusions.length) {
    return `${first} Список покупок уже подогнан под эту сумму.`;
  }
  const skipped = [...filters, ...extraExclusions].slice(0, 4).join(", ");
  return `${first} Исключили: ${skipped} — такие продукты в блюда не попали, а каждый приём пищи остался на месте.`;
}
