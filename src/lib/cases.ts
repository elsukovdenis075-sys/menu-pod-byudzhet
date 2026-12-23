import { DEMO_QUIZ } from "./demo";
import { generateMenu } from "./engine/generate";
import { quizForMode } from "./modes";
import type { GeneratedMenu, MenuModeId, QuizAnswers } from "./types";

export type LandingCaseId = "family" | "student" | "athlete" | "gourmet" | "holiday";

export type LandingCase = {
  id: LandingCaseId;
  mode: MenuModeId;
  title: string;
  subtitle: string;
  quiz: QuizAnswers;
  seed: string;
};

export const LANDING_CASES: LandingCase[] = [
  {
    id: "family",
    mode: "family",
    title: "Семья 9 человек",
    subtitle: "7 000 ₽ · Чижик",
    quiz: DEMO_QUIZ,
    seed: "demo-acceptance-v1",
  },
  {
    id: "student",
    mode: "student",
    title: "Студент",
    subtitle: "2 500 ₽ · один человек",
    quiz: { ...quizForMode("student"), budget: 2500, city: "Москва" },
    seed: "case-student-v1",
  },
  {
    id: "athlete",
    mode: "athlete",
    title: "Спортсмен",
    subtitle: "4 500 ₽ · белок и КБЖУ",
    quiz: { ...quizForMode("athlete"), budget: 4500, city: "Москва" },
    seed: "case-athlete-v1",
  },
  {
    id: "gourmet",
    mode: "gourmet",
    title: "Как в ресторане",
    subtitle: "11 000 ₽ · Перекрёсток",
    quiz: { ...quizForMode("gourmet"), budget: 11000, city: "Москва" },
    seed: "case-gourmet-v1",
  },
  {
    id: "holiday",
    mode: "holiday",
    title: "Новогодний стол",
    subtitle: "7 500 ₽ · на 4 человека",
    quiz: { ...quizForMode("holiday"), budget: 7500, city: "Москва" },
    seed: "case-holiday-v1",
  },
];

export const LANDING_CASE_MAP = Object.fromEntries(LANDING_CASES.map((item) => [item.id, item])) as Record<
  LandingCaseId,
  LandingCase
>;

export function isLandingCaseId(value: unknown): value is LandingCaseId {
  return typeof value === "string" && value in LANDING_CASE_MAP;
}

export function generateLandingCase(id: LandingCaseId): { quiz: QuizAnswers; menu: GeneratedMenu } {
  const item = LANDING_CASE_MAP[id];
  return {
    quiz: item.quiz,
    menu: generateMenu(item.quiz, { seed: item.seed, menuId: `case-${id}` }),
  };
}

export type LandingCaseCard = {
  id: LandingCaseId;
  mode: MenuModeId;
  title: string;
  subtitle: string;
  budget: number;
  total: number;
  savings: number;
  overBudget: boolean;
  highlight: string;
  dishes: string[];
  avgProtein: number;
  showKbju: boolean;
};

let cachedCards: LandingCaseCard[] | null = null;

export function getLandingCaseCards(): LandingCaseCard[] {
  if (cachedCards) return cachedCards;
  cachedCards = LANDING_CASES.map((item) => {
    const { menu } = generateLandingCase(item.id);
    const salmon = menu.days.some((day) => day.dishes.some((dish) => dish.recipeId === "salmon-veg"));
    const highlight =
      item.id === "family" && salmon
        ? `Экономия ${menu.savings} ₽ и лосось в меню`
        : item.id === "athlete"
          ? `В среднем ${menu.avgProtein} г белка в день`
          : item.id === "student"
            ? "Быстрые блюда на одного"
            : item.id === "gourmet"
              ? "Домашние блюда ресторанного уровня"
              : "Праздничный стол без переплат";
    return {
      id: item.id,
      mode: item.mode,
      title: item.title,
      subtitle: item.subtitle,
      budget: menu.budget,
      total: menu.total,
      savings: menu.savings,
      overBudget: menu.overBudget,
      highlight: menu.overBudget ? menu.statusText : highlight,
      dishes: menu.days[0]?.dishes.map((dish) => dish.name) ?? [],
      avgProtein: menu.avgProtein,
      showKbju: menu.showKbju,
    };
  });
  return cachedCards;
}
