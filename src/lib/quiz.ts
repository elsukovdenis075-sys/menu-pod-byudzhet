import { isStoreId } from "../config";
import { clamp } from "./format";
import { isMenuMode } from "./modes";
import type { EquipmentId, MealId, QuizAnswers } from "./types";

const MEALS: MealId[] = ["breakfast", "lunch", "dinner"];

export function emptyQuiz(): QuizAnswers {
  return {
    mode: "family",
    adults: 2,
    children: 0,
    meals: {
      breakfast: { cook: true, together: true },
      lunch: { cook: true, together: false },
      dinner: { cook: true, together: true },
    },
    cookDaysCount: 7,
    skipDays: [],
    equipment: ["stove"],
    kitchen: "home",
    difficulty: "easy",
    countCalories: false,
    hasAllergies: false,
    allergies: [],
    allergyCustom: "",
    exclusions: [],
    pantry: [],
    pantryCustom: [],
    city: "",
    birthday: "",
    familyStory: "",
    healthyAttitude: "",
    healthyNote: "",
    gym: "",
    weightGoal: "",
    budget: 0,
    store: "pyaterochka",
    likedRecipeIds: [],
    dislikedRecipeIds: [],
    likedGroups: [],
    dislikedGroups: [],
  };
}

export function validateQuiz(input: unknown): { ok: true; quiz: QuizAnswers } | { ok: false; error: string } {
  if (!input || typeof input !== "object") return { ok: false, error: "Анкета пустая." };
  const raw = input as Partial<QuizAnswers>;
  const adults = Number(raw.adults);
  const children = Number(raw.children);
  const budget = Number(raw.budget);
  if (!Number.isFinite(adults) || adults < 1 || adults > 12) {
    return { ok: false, error: "Укажите число взрослых от 1 до 12." };
  }
  if (!Number.isFinite(children) || children < 0 || children > 12) {
    return { ok: false, error: "Укажите число детей от 0 до 12." };
  }
  if (!Number.isFinite(budget) || budget <= 0) {
    return { ok: false, error: "Бюджет должен быть положительным числом." };
  }
  const cookDaysCount = clamp(Number(raw.cookDaysCount) || 0, 1, 7);
  const meals = { ...emptyQuiz().meals, ...(raw.meals ?? {}) };
  if (!MEALS.some((meal) => meals[meal]?.cook)) {
    return { ok: false, error: "Выберите хотя бы один приём пищи, который готовите." };
  }
  const equipment = (raw.equipment ?? []).filter(Boolean) as EquipmentId[];
  if (!equipment.length) return { ok: false, error: "Отметьте технику или вариант «ничего из этого»." };

  const quiz: QuizAnswers = {
    ...emptyQuiz(),
    ...raw,
    mode: isMenuMode(raw.mode) ? raw.mode : "family",
    store: isStoreId(raw.store) ? raw.store : "pyaterochka",
    adults,
    children,
    budget: Math.round(budget),
    cookDaysCount,
    skipDays: Array.isArray(raw.skipDays) ? raw.skipDays.map(Number).filter((d) => d >= 0 && d <= 6) : [],
    meals,
    equipment,
    exclusions: Array.isArray(raw.exclusions) ? raw.exclusions.map(String) : [],
    pantry: Array.isArray(raw.pantry) ? raw.pantry.map(String) : [],
    pantryCustom: Array.isArray(raw.pantryCustom) ? raw.pantryCustom.map(String) : [],
    allergies: Array.isArray(raw.allergies) ? raw.allergies : [],
    city: String(raw.city ?? "").slice(0, 80),
    birthday: String(raw.birthday ?? "").slice(0, 20),
    familyStory: String(raw.familyStory ?? "").slice(0, 1000),
    healthyAttitude: String(raw.healthyAttitude ?? "").slice(0, 200),
    healthyNote: String(raw.healthyNote ?? "").slice(0, 300),
    weightGoal: String(raw.weightGoal ?? "").slice(0, 120),
    allergyCustom: String(raw.allergyCustom ?? "").slice(0, 200),
    likedRecipeIds: Array.isArray(raw.likedRecipeIds) ? raw.likedRecipeIds.map(String) : [],
    dislikedRecipeIds: Array.isArray(raw.dislikedRecipeIds) ? raw.dislikedRecipeIds.map(String) : [],
    likedGroups: Array.isArray(raw.likedGroups) ? raw.likedGroups.map(String) : [],
    dislikedGroups: Array.isArray(raw.dislikedGroups) ? raw.dislikedGroups.map(String) : [],
  };
  return { ok: true, quiz };
}
