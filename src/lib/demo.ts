import { quizForMode } from "./modes";
import type { QuizAnswers } from "./types";

export const EXAMPLE_MENU_QUIZ: QuizAnswers = {
  ...quizForMode("family"),
  adults: 2,
  children: 0,
  budget: 5000,
  store: "pyaterochka",
};

export const DEMO_QUIZ: QuizAnswers = {
  mode: "family",
  adults: 5,
  children: 4,
  meals: {
    breakfast: { cook: true, together: true },
    lunch: { cook: true, together: false },
    dinner: { cook: true, together: true },
  },
  cookDaysCount: 6,
  skipDays: [6],
  equipment: ["microwave", "stove", "oven"],
  kitchen: "home",
  difficulty: "easy",
  countCalories: false,
  hasAllergies: false,
  allergies: [],
  allergyCustom: "",
  exclusions: ["Солёные огурцы", "Мёд"],
  pantry: ["eggs", "milk", "bread", "onion", "tomato", "oats", "flour", "sugar", "salt"],
  pantryCustom: [],
  city: "Москва",
  birthday: "",
  familyStory: "Нас девять человек, живём в Москве, хотим есть спокойно и не вылезать за бюджет.",
  healthyAttitude: "стараемся есть проще",
  healthyNote: "",
  gym: "sometimes",
  weightGoal: "нет",
  budget: 7000,
  store: "chizhik",
  likedRecipeIds: [],
  dislikedRecipeIds: [],
  likedGroups: [],
  dislikedGroups: [],
};
