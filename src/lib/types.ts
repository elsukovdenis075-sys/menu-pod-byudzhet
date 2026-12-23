import type { StoreId } from "../config";

export type MealId = "breakfast" | "lunch" | "dinner";
export type MenuModeId = "family" | "student" | "athlete" | "senior" | "economy" | "gourmet" | "holiday";
export type EquipmentId =
  | "stove"
  | "oven"
  | "microwave"
  | "kettle"
  | "multicooker"
  | "airfryer"
  | "blender"
  | "none";
export type DifficultyId = "easy" | "medium" | "any";
export type KitchenId = "home" | "home_convenience";
export type DepartmentId =
  | "vegetables"
  | "dairy"
  | "meat"
  | "grocery"
  | "bread"
  | "frozen"
  | "other";
export type AllergenId =
  | "gluten"
  | "lactose"
  | "nuts"
  | "eggs"
  | "fish"
  | "seafood"
  | "soy"
  | "peanut";
export type PlanId = "month" | "quarter" | "year";
export type Unit = "g" | "ml" | "pcs";

export type MealPlan = {
  cook: boolean;
  together: boolean;
};

export type QuizAnswers = {
  mode: MenuModeId;
  adults: number;
  children: number;
  meals: Record<MealId, MealPlan>;
  cookDaysCount: number;
  skipDays: number[];
  equipment: EquipmentId[];
  kitchen: KitchenId;
  difficulty: DifficultyId;
  countCalories: boolean;
  calorieProfile?: {
    sex: "female" | "male";
    age: number;
    height: number;
    weight: number;
    activity: "low" | "medium" | "high";
    goal: "lose" | "keep" | "gain";
  };
  hasAllergies: boolean;
  allergies: AllergenId[];
  allergyCustom: string;
  exclusions: string[];
  pantry: string[];
  pantryCustom: string[];
  city: string;
  birthday: string;
  familyStory: string;
  healthyAttitude: string;
  healthyNote: string;
  gym: "yes" | "no" | "sometimes" | "";
  weightGoal: string;
  budget: number;
  store: StoreId;
  likedRecipeIds: string[];
  dislikedRecipeIds: string[];
  likedGroups: string[];
  dislikedGroups: string[];
};

export type Product = {
  id: string;
  name: string;
  unit: Unit;
  /** Цена за 1 кг, 1 л или 1 шт. */
  price: number;
  pack: number;
  department: DepartmentId;
  aliases: string[];
  pantryQty: number;
  kcalPer100: number;
  proteinPer100: number;
  fatPer100: number;
  carbsPer100: number;
  allergens: AllergenId[];
  pleasant?: boolean;
};

export type RecipeIngredient = {
  productId: string;
  qty: number;
};

export type Recipe = {
  id: string;
  name: string;
  description: string;
  meals: MealId[];
  minutes: number;
  equipment: EquipmentId[];
  difficulty: "easy" | "medium";
  allergens: AllergenId[];
  convenience?: boolean;
  pleasant?: boolean;
  modes: MenuModeId[];
  fried?: boolean;
  gentle?: boolean;
  kcalPerAdult: number;
  proteinPerAdult: number;
  fatPerAdult: number;
  carbsPerAdult: number;
  ingredients: RecipeIngredient[];
  steps: string[];
  /** Semantic bases: soup, pasta, cutlets, chicken, buckwheat, porridge, eggs, cottage_cheese, fish, beans, potato… */
  baseGroups: string[];
};

export type ScaledIngredient = {
  productId: string;
  name: string;
  qty: number;
  unit: Unit;
  displayQty: string;
};

export type MenuDish = {
  recipeId: string;
  name: string;
  description: string;
  meal: MealId;
  minutes: number;
  equipment: EquipmentId[];
  portionsLabel: string;
  pleasant?: boolean;
  kcal: number;
  protein: number;
  fat: number;
  carbs: number;
  ingredients: ScaledIngredient[];
  steps: string[];
  baseGroups: string[];
};

export type MenuDay = {
  dayIndex: number;
  dayName: string;
  dishes: MenuDish[];
};

export type ShoppingItem = {
  productId: string;
  name: string;
  qty: number;
  unit: Unit;
  displayQty: string;
  price: number;
  department: DepartmentId;
  pleasant?: boolean;
  fromPantryQty: number;
  pantrySaved: number;
};

export type ShoppingGroup = {
  department: DepartmentId;
  title: string;
  items: ShoppingItem[];
  sum: number;
};

export type PleasantHit = {
  productId: string;
  name: string;
  note: string;
};

export type DayMacros = {
  dayIndex: number;
  kcal: number;
  protein: number;
  fat: number;
  carbs: number;
};

export type GeneratedMenu = {
  id: string;
  createdAt: string;
  weekLabel: string;
  mode: MenuModeId;
  modeTitle: string;
  store: StoreId;
  storeTitle: string;
  priceNote: string;
  showKbju: boolean;
  budget: number;
  total: number;
  savings: number;
  monthlySavings: number;
  pantrySavings: number;
  overBudget: boolean;
  overAmount: number;
  statusText: string;
  portions: number;
  portionScale: number;
  adults: number;
  children: number;
  days: MenuDay[];
  shopping: ShoppingGroup[];
  shoppingFlat: ShoppingItem[];
  pleasant: PleasantHit[];
  pantryUsed: { productId: string; name: string; saved: number }[];
  dayMacros: DayMacros[];
  avgProtein: number;
  validationNotes: string[];
};

export type SessionRecord = {
  id: string;
  createdAt: string;
  quiz: QuizAnswers | null;
  email: string | null;
  paid: boolean;
  plan: PlanId | null;
  subscriptionStatus: "none" | "active" | "canceled";
  subscriptionStartedAt: string | null;
  nextChargeAt: string | null;
  telegramId: string | null;
  telegramUsername: string | null;
  botToken: string;
  freeGenerationsUsed: number;
  lastGenerateAt: string | null;
};

export const DEPARTMENT_TITLES: Record<DepartmentId, string> = {
  vegetables: "Овощи и фрукты",
  dairy: "Молочка и яйца",
  meat: "Мясо и рыба",
  grocery: "Бакалея и крупы",
  bread: "Бакалея и крупы",
  frozen: "Прочее",
  other: "Прочее",
};

export const STORE_AISLE_ORDER: DepartmentId[] = ["vegetables", "meat", "dairy", "grocery", "other"];

export function storeAisleId(department: DepartmentId): DepartmentId {
  if (department === "bread") return "grocery";
  if (department === "frozen") return "other";
  return department;
}

export const MEAL_TITLES: Record<MealId, string> = {
  breakfast: "Завтрак",
  lunch: "Обед",
  dinner: "Ужин",
};

export const DAY_NAMES = [
  "Понедельник",
  "Вторник",
  "Среда",
  "Четверг",
  "Пятница",
  "Суббота",
  "Воскресенье",
];

export const EQUIPMENT_TITLES: Record<EquipmentId, string> = {
  stove: "Плита",
  oven: "Духовка",
  microwave: "Микроволновка",
  kettle: "Чайник",
  multicooker: "Мультиварка",
  airfryer: "Аэрогриль",
  blender: "Блендер",
  none: "Ничего из этого",
};

export const ALLERGEN_TITLES: Record<AllergenId, string> = {
  gluten: "Глютен",
  lactose: "Лактоза",
  nuts: "Орехи",
  eggs: "Яйца",
  fish: "Рыба",
  seafood: "Морепродукты",
  soy: "Соя",
  peanut: "Арахис",
};

export const PANTRY_CHIPS: { id: string; label: string }[] = [
  { id: "eggs", label: "Яйца" },
  { id: "milk", label: "Молоко" },
  { id: "bread", label: "Хлеб" },
  { id: "onion", label: "Лук" },
  { id: "tomato", label: "Помидоры" },
  { id: "oats", label: "Овсянка" },
  { id: "flour", label: "Мука" },
  { id: "sugar", label: "Сахар" },
  { id: "salt", label: "Соль" },
  { id: "oil", label: "Масло" },
  { id: "potato", label: "Картофель" },
  { id: "buckwheat", label: "Гречка" },
  { id: "rice", label: "Рис" },
  { id: "pasta", label: "Макароны" },
  { id: "carrot", label: "Морковь" },
  { id: "butter", label: "Сливочное масло" },
];

export const EXCLUSION_CHIPS = [
  "Солёные огурцы",
  "Мёд",
  "Грибы",
  "Субпродукты",
  "Острое",
  "Майонез",
  "Свинина",
  "Рыба",
];

export type DietFilterId =
  | "lactose"
  | "fish"
  | "pork"
  | "nuts"
  | "gluten"
  | "mushrooms"
  | "spicy"
  | "eggs"
  | "chicken"
  | "beef"
  | "onion_garlic"
  | "citrus"
  | "honey"
  | "soy"
  | "tomato";

export const DIET_FILTERS: {
  id: DietFilterId;
  label: string;
  allergens: AllergenId[];
  exclusions: string[];
}[] = [
  { id: "lactose", label: "Лактоза / молочка", allergens: ["lactose"], exclusions: ["молоко", "молочка", "сметана", "творог", "сыр", "кефир"] },
  { id: "fish", label: "Рыба и морепродукты", allergens: ["fish", "seafood"], exclusions: ["рыба", "морепродукты", "селёдка", "креветки"] },
  { id: "pork", label: "Свинина", allergens: [], exclusions: ["свинина", "бекон", "ветчина"] },
  { id: "nuts", label: "Орехи", allergens: ["nuts", "peanut"], exclusions: ["орехи", "арахис"] },
  { id: "gluten", label: "Глютен", allergens: ["gluten"], exclusions: ["глютен"] },
  { id: "mushrooms", label: "Грибы", allergens: [], exclusions: ["грибы", "шампиньоны"] },
  { id: "spicy", label: "Острое", allergens: [], exclusions: ["острое"] },
  { id: "eggs", label: "Яйца", allergens: ["eggs"], exclusions: ["яйца", "яйцо", "майонез"] },
  { id: "chicken", label: "Курица", allergens: [], exclusions: ["курица", "куриное", "бёдра", "бедра", "печень"] },
  { id: "beef", label: "Говядина", allergens: [], exclusions: ["говядина"] },
  { id: "onion_garlic", label: "Лук и чеснок", allergens: [], exclusions: ["лук", "чеснок"] },
  { id: "citrus", label: "Цитрусовые", allergens: [], exclusions: ["лимон", "мандарин", "цитрус"] },
  { id: "honey", label: "Мёд", allergens: [], exclusions: ["мёд", "мед"] },
  { id: "soy", label: "Соя", allergens: ["soy"], exclusions: ["соя", "соевый"] },
  { id: "tomato", label: "Томаты", allergens: [], exclusions: ["помидор", "томат", "помидоры"] },
];

export const RU_CITIES = [
  "Москва",
  "Санкт-Петербург",
  "Новосибирск",
  "Екатеринбург",
  "Казань",
  "Нижний Новгород",
  "Челябинск",
  "Самара",
  "Омск",
  "Ростов-на-Дону",
  "Уфа",
  "Красноярск",
  "Воронеж",
  "Пермь",
  "Волгоград",
  "Краснодар",
  "Саратов",
  "Тюмень",
  "Тольятти",
  "Ижевск",
];
