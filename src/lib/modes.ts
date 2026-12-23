import type { MenuModeId, QuizAnswers } from "./types";

export type MenuMode = {
  id: MenuModeId;
  title: string;
  short: string;
  description: string;
  startLabel: string;
};

export const MENU_MODES: MenuMode[] = [
  {
    id: "family",
    title: "Семейный",
    short: "Взрослые и дети",
    description: "Семейные порции и 1–2 приятных продукта, если бюджет позволяет.",
    startLabel: "Собрать семейное меню",
  },
  {
    id: "student",
    title: "Для студентов",
    short: "15–20 минут",
    description: "Быстрые сытные блюда, минимум техники и простые продукты.",
    startLabel: "Собрать меню на одного",
  },
  {
    id: "athlete",
    title: "Для спортсменов",
    short: "Белок и КБЖУ",
    description: "Курица, индейка, яйца, творог, крупы и рыба — в рамках бюджета.",
    startLabel: "Собрать белковое меню",
  },
  {
    id: "gourmet",
    title: "Как в ресторане",
    short: "Дома, но празднично",
    description: "Выразительные домашние блюда ресторанного уровня из обычных продуктов.",
    startLabel: "Собрать меню как в ресторане",
  },
  {
    id: "holiday",
    title: "Новогодний стол",
    short: "Праздник без переплат",
    description: "Бюджетный новогодний стол: салаты, горячее, закуски, десерты и список покупок.",
    startLabel: "Собрать новогодний стол",
  },
];

/** Старые режимы остаются в генераторе для уже сохранённых анкет, но скрыты из выбора. */
const HIDDEN_MODES: MenuMode[] = [
  {
    id: "senior",
    title: "Для пенсионеров",
    short: "Мягкая кухня",
    description: "Супы, каши, запеканки и тушёное без тяжёлого жареного.",
    startLabel: "Собрать щадящее меню",
  },
  {
    id: "economy",
    title: "Максимальная экономия",
    short: "Когда важен каждый рубль",
    description: "Сытные ультрабюджетные блюда с минимальной ценой порции.",
    startLabel: "Собрать экономное меню",
  },
];

export const MODE_MAP = Object.fromEntries([...MENU_MODES, ...HIDDEN_MODES].map((mode) => [mode.id, mode])) as Record<
  MenuModeId,
  MenuMode
>;

export function isMenuMode(value: unknown): value is MenuModeId {
  return typeof value === "string" && value in MODE_MAP;
}

export function isPublicMenuMode(value: unknown): value is MenuModeId {
  return typeof value === "string" && MENU_MODES.some((mode) => mode.id === value);
}

function baseQuiz(): QuizAnswers {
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

export function quizForMode(mode: MenuModeId): QuizAnswers {
  const base = baseQuiz();
  if (mode === "family") {
    return {
      ...base,
      mode,
      adults: 2,
      children: 2,
      equipment: ["stove", "oven", "microwave"],
      budget: 5500,
    };
  }
  if (mode === "student") {
    return {
      ...base,
      mode,
      adults: 1,
      children: 0,
      equipment: ["stove", "microwave", "kettle"],
      kitchen: "home_convenience",
      difficulty: "easy",
      budget: 2500,
      meals: {
        breakfast: { cook: true, together: false },
        lunch: { cook: true, together: false },
        dinner: { cook: true, together: false },
      },
    };
  }
  if (mode === "athlete") {
    return {
      ...base,
      mode,
      adults: 1,
      children: 0,
      equipment: ["stove", "oven", "microwave"],
      countCalories: true,
      calorieProfile: { sex: "male", age: 28, height: 180, weight: 80, activity: "high", goal: "keep" },
      gym: "yes",
      weightGoal: "хочу больше энергии",
      healthyAttitude: "следим внимательно",
      budget: 4500,
    };
  }
  if (mode === "senior") {
    return {
      ...base,
      mode,
      adults: 2,
      children: 0,
      equipment: ["stove", "oven"],
      difficulty: "easy",
      budget: 4000,
      healthyAttitude: "стараемся есть проще",
    };
  }
  if (mode === "gourmet") {
    return {
      ...base,
      mode,
      adults: 2,
      children: 0,
      equipment: ["stove", "oven", "blender", "microwave"],
      difficulty: "medium",
      budget: 11000,
      store: "perekrestok",
    };
  }
  if (mode === "holiday") {
    return {
      ...base,
      mode,
      adults: 4,
      children: 0,
      equipment: ["stove", "oven", "microwave"],
      difficulty: "any",
      budget: 7500,
      store: "perekrestok",
    };
  }
  return {
    ...base,
    mode: "economy",
    adults: 2,
    children: 0,
    equipment: ["stove"],
    difficulty: "easy",
    budget: 2800,
  };
}

export function portionFactor(mode: MenuModeId): number {
  if (mode === "athlete") return 1.15;
  if (mode === "senior") return 0.85;
  return 1;
}
