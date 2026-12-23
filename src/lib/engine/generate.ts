import { config, getStore, isStoreId, storePriceNote } from "../../config";
import { getProduct } from "../catalog/products";
import { getRecipe, RECIPES } from "../catalog/recipes";
import { formatQty } from "../format";
import { isMenuMode, MODE_MAP, portionFactor } from "../modes";
import {
  DAY_NAMES,
  MEAL_TITLES,
  type EquipmentId,
  type GeneratedMenu,
  type MealId,
  type MenuDay,
  type MenuDish,
  type PleasantHit,
  type QuizAnswers,
  type Recipe,
} from "../types";
import { buildShopping, estimateRecipeCost } from "./shopping";
import {
  calendarRotationKey,
  expandNeedles,
  hashSeed,
  mulberry32,
  normalizeDishTitle,
  recipeBlockedByExclusions,
  resolvePantryIds,
} from "./text";

export type GenerateOptions = {
  cheaper?: boolean;
  seed?: string;
  menuId?: string;
  recentIds?: string[];
  weekOffset?: number;
  now?: Date;
};

const MEALS: MealId[] = ["breakfast", "lunch", "dinner"];

export function familyPortions(quiz: QuizAnswers): number {
  return (quiz.adults + quiz.children * config.childPortionFactor) * portionFactor(quiz.mode);
}

export function cookingDayIndexes(quiz: QuizAnswers): number[] {
  const skip = new Set(quiz.skipDays);
  const days = [0, 1, 2, 3, 4, 5, 6].filter((day) => !skip.has(day));
  return days.slice(0, quiz.cookDaysCount);
}

export function cookedMeals(quiz: QuizAnswers): MealId[] {
  return MEALS.filter((meal) => quiz.meals[meal]?.cook);
}

function userEquipment(quiz: QuizAnswers): Set<EquipmentId> {
  const set = new Set(quiz.equipment.filter((item) => item !== "none"));
  return set;
}

function recipeFitsEquipment(recipe: Recipe, quiz: QuizAnswers): boolean {
  if (!recipe.equipment.length) return true;
  const have = userEquipment(quiz);
  if (have.size === 0) return recipe.equipment.length === 0;
  return recipe.equipment.every((item) => {
    if (item === "kettle") return have.has("kettle") || have.has("stove");
    return have.has(item);
  });
}

function recipeFitsDifficulty(recipe: Recipe, quiz: QuizAnswers): boolean {
  if (quiz.difficulty === "any") return true;
  if (quiz.difficulty === "easy") return recipe.difficulty === "easy" && recipe.minutes <= 50;
  return true;
}

function blockedAllergens(quiz: QuizAnswers): Set<string> {
  const set = new Set<string>(quiz.hasAllergies ? quiz.allergies : []);
  const custom = expandNeedles([quiz.allergyCustom]);
  const extra = expandNeedles([...quiz.exclusions, quiz.allergyCustom]);
  if (custom.some((item) => item.includes("глютен")) || extra.some((item) => item.includes("глютен"))) set.add("gluten");
  if (custom.some((item) => item.includes("лактоз") || item.includes("молок") || item.includes("молочк")) || extra.some((item) => item.includes("лактоз") || item.includes("молок") || item.includes("молочк"))) {
    set.add("lactose");
  }
  if (custom.some((item) => item.includes("орех")) || extra.some((item) => item.includes("орех"))) set.add("nuts");
  if (custom.some((item) => item.includes("яйц")) || extra.some((item) => item.includes("яйц"))) set.add("eggs");
  if (custom.some((item) => item.includes("рыб")) || extra.some((item) => item.includes("рыб"))) set.add("fish");
  if (custom.some((item) => item.includes("морепродукт")) || extra.some((item) => item.includes("морепродукт"))) set.add("seafood");
  if (custom.some((item) => item.includes("соя") || item.includes("соев"))) set.add("soy");
  if (custom.some((item) => item.includes("арахис")) || extra.some((item) => item.includes("арахис"))) set.add("peanut");
  return set;
}

function isAwkwardDish(name: string): boolean {
  const hay = name.toLowerCase().replaceAll("ё", "е");
  return (
    hay.includes("с хлебом") ||
    hay.includes("и хлеб") ||
    hay.includes("творог с огурц") ||
    hay.includes("кефир с хлеб") ||
    hay.includes("яйцо с хлеб") ||
    hay.includes("макароны с луком") ||
    hay.includes("гречка с луком")
  );
}

export function eligibleRecipes(quiz: QuizAnswers, meal?: MealId): Recipe[] {
  const allergens = blockedAllergens(quiz);
  const needles = expandNeedles([...quiz.exclusions, quiz.allergyCustom]);
  const base = RECIPES.filter((recipe) => {
    if (meal && !recipe.meals.includes(meal)) return false;
    if (!recipe.modes.includes(quiz.mode)) return false;
    if (quiz.mode === "student" && recipe.minutes > 25) return false;
    if (quiz.mode === "senior" && recipe.fried) return false;
    if (recipe.convenience && quiz.kitchen === "home") return false;
    if (!recipeFitsEquipment(recipe, quiz)) return false;
    if (!recipeFitsDifficulty(recipe, quiz)) return false;
    if (recipe.allergens.some((item) => allergens.has(item))) return false;
    const products = recipe.ingredients.map((item) => getProduct(item.productId));
    if (products.some((product) => product.allergens.some((item) => allergens.has(item)))) return false;
    if (recipeBlockedByExclusions(recipe, products, needles)) return false;
    if ((quiz.dislikedRecipeIds ?? []).includes(recipe.id)) return false;
    if (isAwkwardDish(recipe.name)) return false;
    return true;
  });
  const withoutDislikedGroups = base.filter(
    (recipe) => !(recipe.baseGroups ?? []).some((group) => (quiz.dislikedGroups ?? []).includes(group)),
  );
  return withoutDislikedGroups.length ? withoutDislikedGroups : base;
}

function pantryScore(recipe: Recipe, pantryIds: Set<string>): number {
  return recipe.ingredients.filter((item) => pantryIds.has(item.productId)).length;
}

function calorieTarget(quiz: QuizAnswers): number | null {
  if (quiz.mode === "athlete" && !quiz.calorieProfile) return 2400;
  if (!quiz.countCalories && quiz.mode !== "athlete") return null;
  if (!quiz.calorieProfile) return quiz.mode === "athlete" ? 2400 : null;
  const p = quiz.calorieProfile;
  const bmr =
    p.sex === "male"
      ? 10 * p.weight + 6.25 * p.height - 5 * p.age + 5
      : 10 * p.weight + 6.25 * p.height - 5 * p.age - 161;
  const activity = p.activity === "high" ? 1.55 : p.activity === "medium" ? 1.4 : 1.25;
  let tdee = bmr * activity;
  if (p.goal === "lose") tdee *= 0.85;
  if (p.goal === "gain") tdee *= 1.12;
  if (quiz.weightGoal.includes("сброс")) tdee *= 0.9;
  if (quiz.weightGoal.includes("набрать")) tdee *= 1.08;
  return Math.round(tdee);
}

function scaleDish(recipe: Recipe, meal: MealId, quiz: QuizAnswers, portionScale = 1): MenuDish {
  const portions = familyPortions(quiz) * portionScale;
  const ingredients = recipe.ingredients
    .filter((item) => item.qty > 0)
    .map((item) => {
      const product = getProduct(item.productId);
      const qty = item.qty * portions;
      return {
        productId: product.id,
        name: product.name,
        qty,
        unit: product.unit,
        displayQty: formatQty(qty, product.unit),
      };
    });
  const people = quiz.adults + quiz.children;
  const portionNote =
    quiz.mode === "family"
      ? " · детская ≈ 0,6 взрослой"
      : quiz.mode === "senior"
        ? " · спокойная порция"
        : quiz.mode === "athlete"
          ? " · порция с запасом белка"
          : quiz.mode === "gourmet"
            ? " · блюдо как в ресторане"
            : quiz.mode === "holiday"
              ? " · новогодний стол"
              : "";
  return {
    recipeId: recipe.id,
    name: recipe.name,
    description: recipe.description,
    meal,
    minutes: recipe.minutes,
    equipment: recipe.equipment,
    portionsLabel: `${people} ${people === 1 ? "порция" : people < 5 ? "порции" : "порций"}${portionNote}`,
    pleasant: recipe.pleasant,
    kcal: Math.round(recipe.kcalPerAdult * portions),
    protein: Math.round(recipe.proteinPerAdult * portions),
    fat: Math.round(recipe.fatPerAdult * portions),
    carbs: Math.round(recipe.carbsPerAdult * portions),
    ingredients,
    steps: recipe.steps,
    baseGroups: recipe.baseGroups ?? [],
  };
}

function recipeTitle(recipe: Recipe): string {
  return normalizeDishTitle(recipe.name);
}

function groupsOf(recipe: Recipe): string[] {
  return recipe.baseGroups?.length ? recipe.baseGroups : ["other"];
}

function sharesGroup(recipe: Recipe, others: Recipe[]): boolean {
  const mine = new Set(groupsOf(recipe));
  return others.some((item) => groupsOf(item).some((group) => mine.has(group)));
}

function usedIdsAndTitles(days: MenuDay[], except?: { dayIndex: number; meal: MealId }) {
  const ids = new Set<string>();
  const titles = new Set<string>();
  for (const day of days) {
    for (const dish of day.dishes) {
      if (except && day.dayIndex === except.dayIndex && dish.meal === except.meal) continue;
      ids.add(dish.recipeId);
      titles.add(normalizeDishTitle(dish.name));
    }
  }
  return { ids, titles };
}

function dayRecipes(day: MenuDay, exceptMeal?: MealId): Recipe[] {
  return day.dishes.filter((dish) => dish.meal !== exceptMeal).map((dish) => getRecipe(dish.recipeId));
}

function replacementAllowed(menu: MenuDay[], dayIndex: number, meal: MealId, recipe: Recipe, allowCollision = false): boolean {
  const { ids, titles } = usedIdsAndTitles(menu, { dayIndex, meal });
  if (ids.has(recipe.id) || titles.has(recipeTitle(recipe))) return false;
  const day = menu.find((item) => item.dayIndex === dayIndex);
  if (!day) return false;
  if (!allowCollision && sharesGroup(recipe, dayRecipes(day, meal))) return false;
  return true;
}

function candidatePool(
  quiz: QuizAnswers,
  meal: MealId,
  usedIds: Set<string>,
  usedTitles: Set<string>,
  dayOthers: Recipe[],
  recentIds: Set<string>,
  allowRecent: boolean,
  allowCollision: boolean,
): Recipe[] {
  return eligibleRecipes(quiz, meal).filter((recipe) => {
    if (usedIds.has(recipe.id) || usedTitles.has(recipeTitle(recipe))) return false;
    if (!allowRecent && recentIds.has(recipe.id)) return false;
    if (!allowCollision && sharesGroup(recipe, dayOthers)) return false;
    return true;
  });
}

function pickFromPools(
  pools: Recipe[][],
  used: Map<string, number>,
  pantryIds: Set<string>,
  portions: number,
  rand: () => number,
  mode: "balance" | "cheap" | "tasty",
  calorieBias: number | null,
  quiz: QuizAnswers,
): Recipe | null {
  for (const pool of pools) {
    const recipe = pickRecipe(pool, used, pantryIds, portions, rand, mode, calorieBias, quiz);
    if (recipe) return recipe;
  }
  return null;
}

function pickRecipe(
  pool: Recipe[],
  used: Map<string, number>,
  pantryIds: Set<string>,
  portions: number,
  rand: () => number,
  mode: "balance" | "cheap" | "tasty",
  calorieBias: number | null,
  quiz: QuizAnswers,
): Recipe | null {
  if (!pool.length) return null;
  const scored = pool.map((recipe) => {
    const cost = estimateRecipeCost(recipe.ingredients, portions, quiz.store);
    const repeats = used.get(recipe.id) ?? 0;
    let score = 10 - repeats * 6;
    score += pantryScore(recipe, pantryIds) * 1.4;
    if (mode === "cheap" || quiz.mode === "economy") score += Math.max(0, 22 - cost / 25);
    if (quiz.mode === "economy") score += recipe.kcalPerAdult / Math.max(cost / Math.max(portions, 1), 1) / 8;
    if (quiz.mode === "student") score += recipe.minutes <= 20 ? 7 : 2;
    if (quiz.mode === "athlete") score += recipe.proteinPerAdult / 4;
    if (quiz.mode === "senior") score += recipe.gentle ? 5 : 0;
    if (quiz.mode === "gourmet") score += recipe.pleasant ? 5 : 0;
    if (quiz.mode === "holiday") score += recipe.pleasant ? 4 : 0;
    if ((quiz.likedRecipeIds ?? []).includes(recipe.id)) score += 14;
    if ((recipe.baseGroups ?? []).some((group) => (quiz.likedGroups ?? []).includes(group))) score += 7;
    if (mode === "tasty" && quiz.mode === "family") score += recipe.pleasant ? 8 : 0;
    if (mode === "balance" && quiz.mode === "family") score += recipe.pleasant ? 1.5 : 0;
    if (mode !== "cheap" && quiz.mode !== "economy") score += Math.min(6, cost / 80);
    if (calorieBias != null) {
      const delta = Math.abs(recipe.kcalPerAdult - calorieBias / 3);
      score += Math.max(0, 4 - delta / 80);
    }
    score -= repeats * 3;
    score += rand() * 2.2;
    return { recipe, score };
  });
  scored.sort((a, b) => b.score - a.score);
  const top = scored.slice(0, Math.min(4, scored.length));
  return top[Math.floor(rand() * top.length)]?.recipe ?? scored[0].recipe;
}

function pleasantHits(menuDays: MenuDay[], shoppingIds: Set<string>): PleasantHit[] {
  const hits: PleasantHit[] = [];
  const seen = new Set<string>();
  for (const day of menuDays) {
    for (const dish of day.dishes) {
      if (dish.pleasant && !seen.has(dish.recipeId)) {
        seen.add(dish.recipeId);
        hits.push({
          productId: dish.recipeId,
          name: dish.name,
          note: "Это блюдо поместилось в бюджет — не только самая простая еда.",
        });
      }
    }
  }
  for (const id of ["salmon", "berries", "cod", "cheese"]) {
    if (shoppingIds.has(id) && !seen.has(id) && !hits.some((hit) => hit.name.toLowerCase().includes(getProduct(id).name.toLowerCase().split(" ")[0]))) {
      const product = getProduct(id);
      seen.add(id);
      hits.push({
        productId: id,
        name: product.name,
        note: "Приятный продукт вошёл в список покупок и не выбил неделю из бюджета.",
      });
    }
  }
  return hits.slice(0, 2);
}

function assembleDays(
  quiz: QuizAnswers,
  rand: () => number,
  mode: "balance" | "cheap" | "tasty",
  recentIds: Set<string>,
): MenuDay[] {
  const days = cookingDayIndexes(quiz);
  const meals = cookedMeals(quiz);
  const pantryIds = new Set(resolvePantryIds(quiz.pantry, quiz.pantryCustom));
  const portions = familyPortions(quiz);
  const used = new Map<string, number>();
  const usedTitles = new Set<string>();
  const kcal = calorieTarget(quiz);
  const result: MenuDay[] = [];
  const dayOrder = [...days].sort(() => rand() - 0.5);

  for (const dayIndex of dayOrder) {
    const dishes: MenuDish[] = [];
    const mealOrder = [...meals].sort(() => rand() - 0.5);
    for (const meal of mealOrder) {
      const usedIds = new Set(used.keys());
      const dayOthers = dishes.map((dish) => getRecipe(dish.recipeId));
      const pools = [
        candidatePool(quiz, meal, usedIds, usedTitles, dayOthers, recentIds, false, false),
        candidatePool(quiz, meal, usedIds, usedTitles, dayOthers, recentIds, true, false),
        candidatePool(quiz, meal, usedIds, usedTitles, dayOthers, recentIds, true, true),
      ];
      let recipe = pickFromPools(pools, used, pantryIds, portions, rand, mode, kcal, quiz);
      if (!recipe) {
        const fallback = eligibleRecipes(quiz, meal);
        const unused = fallback.filter((item) => !used.has(item.id));
        const pool = unused.length ? unused : fallback;
        recipe = pool[Math.floor(rand() * pool.length)] ?? pool[0] ?? null;
      }
      if (!recipe) continue;
      used.set(recipe.id, (used.get(recipe.id) ?? 0) + 1);
      usedTitles.add(recipeTitle(recipe));
      dishes.push(scaleDish(recipe, meal, quiz));
    }
    dishes.sort((a, b) => meals.indexOf(a.meal) - meals.indexOf(b.meal));
    result.push({ dayIndex, dayName: DAY_NAMES[dayIndex], dishes });
  }
  const filled = result.sort((a, b) => a.dayIndex - b.dayIndex);
  for (const day of filled) {
    for (const meal of meals) {
      if (day.dishes.some((dish) => dish.meal === meal)) continue;
      const fallback = eligibleRecipes(quiz, meal);
      const usedIds = new Set(filled.flatMap((item) => item.dishes.map((dish) => dish.recipeId)));
      const recipe = fallback.find((item) => !usedIds.has(item.id)) ?? fallback[0];
      if (!recipe) continue;
      day.dishes.push(scaleDish(recipe, meal, quiz));
    }
    day.dishes.sort((a, b) => meals.indexOf(a.meal) - meals.indexOf(b.meal));
  }
  return filled;
}

function replaceDishInDays(
  days: MenuDay[],
  dayIndex: number,
  meal: MealId,
  recipe: Recipe,
  quiz: QuizAnswers,
  portionScale = 1,
): MenuDay[] {
  return days.map((day) => {
    if (day.dayIndex !== dayIndex) return day;
    return {
      ...day,
      dishes: day.dishes.map((dish) => (dish.meal === meal ? scaleDish(recipe, meal, quiz, portionScale) : dish)),
    };
  });
}

function rescaleDays(days: MenuDay[], quiz: QuizAnswers, portionScale: number): MenuDay[] {
  return days.map((day) => ({
    ...day,
    dishes: day.dishes.map((dish) => scaleDish(getRecipe(dish.recipeId), dish.meal, quiz, portionScale)),
  }));
}

function boostAthletePortions(quiz: QuizAnswers, days: MenuDay[]): { days: MenuDay[]; portionScale: number } {
  if (quiz.mode !== "athlete") return { days, portionScale: 1 };
  const target = calorieTarget(quiz) ?? 2600;
  const pantryIds = resolvePantryIds(quiz.pantry, quiz.pantryCustom);
  let portionScale = 1;
  let current = days;
  for (let i = 0; i < 8; i += 1) {
    const avgKcal = current.reduce((sum, day) => sum + day.dishes.reduce((inner, dish) => inner + dish.kcal, 0), 0) / Math.max(current.length, 1);
    if (avgKcal >= target * 0.92) break;
    const nextScale = Math.round((portionScale + 0.12) * 100) / 100;
    const next = rescaleDays(days, quiz, nextScale);
    if (buildShopping(next, pantryIds, quiz.store).total > quiz.budget) break;
    portionScale = nextScale;
    current = next;
  }
  return { days: current, portionScale };
}

function optimize(
  quiz: QuizAnswers,
  days: MenuDay[],
  pantryIds: string[],
  cheaper: boolean,
): MenuDay[] {
  let current = days;
  const portions = familyPortions(quiz);
  const pantry = new Set(pantryIds);

  const costOf = (menu: MenuDay[]) => buildShopping(menu, pantryIds, quiz.store).total;

  const repeatCount = (menu: MenuDay[], recipeId: string) =>
    menu.reduce((sum, day) => sum + day.dishes.filter((dish) => dish.recipeId === recipeId).length, 0);

  for (let i = 0; i < 18; i += 1) {
    const total = costOf(current);
    if (total <= quiz.budget * (cheaper ? 0.78 : 0.9)) break;
    let best: { day: number; meal: MealId; recipe: Recipe; total: number; repeats: number } | null = null;
    for (const day of current) {
      for (const dish of day.dishes) {
          const pool = eligibleRecipes(quiz, dish.meal).filter((recipe) => recipe.id !== dish.recipeId && replacementAllowed(current, day.dayIndex, dish.meal, recipe));
        for (const recipe of pool) {
          const repeats = repeatCount(current, recipe.id);
          if (repeats >= 1) continue;
          const next = replaceDishInDays(current, day.dayIndex, dish.meal, recipe, quiz);
          const nextTotal = costOf(next);
          if (nextTotal < total && (!best || nextTotal < best.total || (nextTotal === best.total && repeats < best.repeats))) {
            best = { day: day.dayIndex, meal: dish.meal, recipe, total: nextTotal, repeats };
          }
        }
      }
    }
    if (!best) break;
    current = replaceDishInDays(current, best.day, best.meal, best.recipe, quiz);
  }

  if (!cheaper && quiz.mode === "family") {
    const total = costOf(current);
    if (total < quiz.budget * 0.93) {
      const pleasantPool = eligibleRecipes(quiz)
        .filter((recipe) => recipe.pleasant)
        .sort((a, b) => Number(b.id === "salmon-veg") - Number(a.id === "salmon-veg"));
      let added = 0;
      outer: for (const recipe of pleasantPool) {
        for (const day of current) {
          for (const dish of day.dishes) {
            if (!recipe.meals.includes(dish.meal) || dish.recipeId === recipe.id) continue;
            if (current.some((item) => item.dishes.some((entry) => entry.recipeId === recipe.id))) continue;
            if (!replacementAllowed(current, day.dayIndex, dish.meal, recipe)) continue;
            const next = replaceDishInDays(current, day.dayIndex, dish.meal, recipe, quiz);
            const nextTotal = costOf(next);
            const cap = recipe.id === "salmon-veg" ? quiz.budget * 0.97 : quiz.budget * 0.92;
            if (nextTotal <= cap && nextTotal < quiz.budget && nextTotal >= costOf(current) - 80) {
              current = next;
              added += 1;
              if (added >= 2) break outer;
            }
          }
        }
      }

      for (let i = 0; i < 12; i += 1) {
        const totalNow = costOf(current);
        if (totalNow <= quiz.budget * 0.9) break;
        let best: { day: number; meal: MealId; recipe: Recipe; total: number } | null = null;
        for (const day of current) {
          for (const dish of day.dishes) {
            if (dish.pleasant) continue;
            const pool = eligibleRecipes(quiz, dish.meal).filter((recipe) => recipe.id !== dish.recipeId && !recipe.pleasant && replacementAllowed(current, day.dayIndex, dish.meal, recipe));
            for (const recipe of pool) {
              if (repeatCount(current, recipe.id) >= 1) continue;
              const next = replaceDishInDays(current, day.dayIndex, dish.meal, recipe, quiz);
              const nextTotal = costOf(next);
              if (nextTotal < totalNow && (!best || nextTotal < best.total)) {
                best = { day: day.dayIndex, meal: dish.meal, recipe, total: nextTotal };
              }
            }
          }
        }
        if (!best) break;
        current = replaceDishInDays(current, best.day, best.meal, best.recipe, quiz);
      }
    }

    if (costOf(current) < quiz.budget * 0.75) {
      for (const day of current) {
        for (const dish of day.dishes) {
          const pool = eligibleRecipes(quiz, dish.meal)
            .filter((recipe) => recipe.id !== dish.recipeId && replacementAllowed(current, day.dayIndex, dish.meal, recipe))
            .sort(
              (a, b) =>
                estimateRecipeCost(b.ingredients, portions, quiz.store) +
                pantryScore(b, pantry) * 10 -
                (estimateRecipeCost(a.ingredients, portions, quiz.store) + pantryScore(a, pantry) * 10),
            );
          const richer = pool[0];
          if (!richer) continue;
          const next = replaceDishInDays(current, day.dayIndex, dish.meal, richer, quiz);
          const nextTotal = costOf(next);
          if (nextTotal <= quiz.budget * 0.9 && nextTotal > costOf(current)) {
            current = next;
          }
        }
      }
    }
  }

  if (quiz.mode === "athlete") {
    for (let i = 0; i < 8; i += 1) {
      let best: { day: number; meal: MealId; recipe: Recipe; gain: number; total: number } | null = null;
      for (const day of current) {
        for (const dish of day.dishes) {
          const currentProtein = getRecipe(dish.recipeId).proteinPerAdult;
          const pool = eligibleRecipes(quiz, dish.meal).filter(
            (recipe) => recipe.id !== dish.recipeId && recipe.proteinPerAdult > currentProtein && replacementAllowed(current, day.dayIndex, dish.meal, recipe),
          );
          for (const recipe of pool) {
            if (repeatCount(current, recipe.id) >= 1) continue;
            const next = replaceDishInDays(current, day.dayIndex, dish.meal, recipe, quiz);
            const nextTotal = costOf(next);
            if (nextTotal > quiz.budget) continue;
            const gain = recipe.proteinPerAdult - currentProtein;
            if (!best || gain > best.gain || (gain === best.gain && nextTotal < best.total)) {
              best = { day: day.dayIndex, meal: dish.meal, recipe, gain, total: nextTotal };
            }
          }
        }
      }
      if (!best) break;
      current = replaceDishInDays(current, best.day, best.meal, best.recipe, quiz);
    }
  }

  return current;
}

export function validateMenu(quiz: QuizAnswers, menu: GeneratedMenu): string[] {
  const notes: string[] = [];
  const allergens = blockedAllergens(quiz);
  const needles = expandNeedles([...quiz.exclusions, quiz.allergyCustom]);
  const meals = new Set(cookedMeals(quiz));
  const days = new Set(cookingDayIndexes(quiz));

  if (!menu.days.length) notes.push("Нет дней готовки.");
  for (const day of menu.days) {
    if (!days.has(day.dayIndex)) notes.push(`Лишний день: ${day.dayName}`);
    for (const dish of day.dishes) {
      if (!meals.has(dish.meal)) notes.push(`Лишний приём пищи: ${MEAL_TITLES[dish.meal]}`);
      const recipe = getRecipe(dish.recipeId);
      if (!recipe.modes.includes(quiz.mode)) notes.push(`Блюдо не из выбранного режима: ${dish.name}`);
      if (quiz.mode === "student" && recipe.minutes > 25) notes.push(`Слишком долго для студенческого режима: ${dish.name}`);
      if (quiz.mode === "senior" && recipe.fried) notes.push(`Жареное блюдо не подходит для щадящего режима: ${dish.name}`);
      if (!recipeFitsEquipment(recipe, quiz)) notes.push(`Техника не подходит: ${dish.name}`);
      const products = recipe.ingredients.map((item) => getProduct(item.productId));
      if (recipe.allergens.some((item) => allergens.has(item))) notes.push(`Аллерген в блюде: ${dish.name}`);
      if (recipeBlockedByExclusions(recipe, products, needles)) notes.push(`Исключение в блюде: ${dish.name}`);
    }
  }

  const pantryIds = resolvePantryIds(quiz.pantry, quiz.pantryCustom);
  for (const item of menu.shoppingFlat) {
    if (pantryIds.includes(item.productId)) {
      const product = getProduct(item.productId);
      if (item.qty <= 0 && item.fromPantryQty <= 0) notes.push(`Пустая покупка: ${item.name}`);
      if (product.pantryQty > 0 && item.fromPantryQty <= 0) {
        notes.push(`Домашний запас не учтён: ${item.name}`);
      }
    }
  }

  const seenIds = new Set<string>();
  const seenTitles = new Set<string>();
  for (const day of menu.days) {
    const groups = new Set<string>();
    for (const dish of day.dishes) {
      if (seenIds.has(dish.recipeId)) notes.push(`Повтор блюда: ${dish.name}`);
      const title = normalizeDishTitle(dish.name);
      if (seenTitles.has(title)) notes.push(`Повтор названия: ${dish.name}`);
      seenIds.add(dish.recipeId);
      seenTitles.add(title);
      for (const group of dish.baseGroups ?? getRecipe(dish.recipeId).baseGroups) {
        if (groups.has(group)) notes.push(`Одинаковая основа в один день: ${dish.name}`);
        groups.add(group);
      }
    }
  }

  const honey = needles.some((item) => item.includes("мед"));
  const pickles = needles.some((item) => item.includes("огурц") && (item.includes("солен") || item.includes("марин")));
  const blob = JSON.stringify(menu).toLowerCase().replaceAll("ё", "е");
  if (honey && blob.includes("мед") && blob.includes("мёд".replace("ё", "е"))) {
    // checked below more strictly
  }
  if (honey && (blob.includes("\"honey\"") || blob.includes("мед"))) {
    if (menu.shoppingFlat.some((item) => item.productId === "honey") || menu.days.some((day) => day.dishes.some((dish) => dish.recipeId === "honey-pancakes"))) {
      notes.push("В меню остался мёд.");
    }
  }
  if (pickles && (menu.shoppingFlat.some((item) => item.productId === "pickles") || menu.days.some((day) => day.dishes.some((dish) => dish.recipeId === "rassolnik")))) {
    notes.push("В меню остались солёные огурцы.");
  }

  return notes;
}

function finalize(quiz: QuizAnswers, days: MenuDay[], menuId: string, portionScale = 1): GeneratedMenu {
  const pantryIds = resolvePantryIds(quiz.pantry, quiz.pantryCustom);
  const shopping = buildShopping(days, pantryIds, quiz.store);
  const store = getStore(quiz.store);
  const savings = Math.round(quiz.budget - shopping.total);
  const overBudget = shopping.total > quiz.budget;
  const pleasant = quiz.mode === "family" ? pleasantHits(days, new Set(shopping.flat.map((item) => item.productId))) : [];
  const dayMacros = days.map((day) => ({
    dayIndex: day.dayIndex,
    kcal: day.dishes.reduce((sum, dish) => sum + dish.kcal, 0),
    protein: day.dishes.reduce((sum, dish) => sum + dish.protein, 0),
    fat: day.dishes.reduce((sum, dish) => sum + dish.fat, 0),
    carbs: day.dishes.reduce((sum, dish) => sum + dish.carbs, 0),
  }));
  const menu: GeneratedMenu = {
    id: menuId,
    createdAt: new Date().toISOString(),
    weekLabel: "Меню на неделю",
    mode: quiz.mode,
    modeTitle: MODE_MAP[quiz.mode].title,
    store: store.id,
    storeTitle: store.title,
    priceNote: storePriceNote(store.title),
    showKbju: quiz.mode === "athlete" || quiz.countCalories,
    budget: quiz.budget,
    total: shopping.total,
    savings,
    monthlySavings: Math.max(0, savings) * 4,
    pantrySavings: shopping.pantrySavings,
    overBudget,
    overAmount: overBudget ? shopping.total - quiz.budget : 0,
    statusText: overBudget
      ? `Не уложились: список дороже бюджета на ${shopping.total - quiz.budget} ₽`
      : `Уложились в бюджет и сохранили ${savings} ₽`,
    portions: familyPortions(quiz) * portionScale,
    portionScale,
    adults: quiz.adults,
    children: quiz.children,
    days,
    shopping: shopping.groups,
    shoppingFlat: shopping.flat,
    pleasant,
    pantryUsed: shopping.pantryUsed,
    dayMacros,
    avgProtein: dayMacros.length
      ? Math.round(dayMacros.reduce((sum, day) => sum + day.protein, 0) / dayMacros.length)
      : 0,
    validationNotes: [],
  };
  menu.validationNotes = validateMenu(quiz, menu);
  return menu;
}

function normalizeQuiz(quiz: QuizAnswers): QuizAnswers {
  return {
    ...quiz,
    mode: isMenuMode(quiz.mode) ? quiz.mode : "family",
    store: isStoreId(quiz.store) ? quiz.store : "pyaterochka",
    likedRecipeIds: quiz.likedRecipeIds ?? [],
    dislikedRecipeIds: quiz.dislikedRecipeIds ?? [],
    likedGroups: quiz.likedGroups ?? [],
    dislikedGroups: quiz.dislikedGroups ?? [],
  };
}

export function generateMenu(input: QuizAnswers, options?: GenerateOptions): GeneratedMenu {
  const quiz = normalizeQuiz(input);
  const cheaper = Boolean(options?.cheaper) || quiz.mode === "economy";
  const recentIds = new Set(options?.recentIds ?? []);
  const seedBase = `${options?.seed ?? JSON.stringify(quiz)}:${calendarRotationKey(options?.now)}:off${options?.weekOffset ?? 0}`;
  let best: GeneratedMenu | null = null;

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const rand = mulberry32(hashSeed(`${seedBase}:${attempt}:${cheaper ? "cheap" : "base"}`));
    const mode = cheaper ? "cheap" : attempt === 2 ? "tasty" : "balance";
    let days = assembleDays(quiz, rand, mode, recentIds);
    days = optimize(quiz, days, resolvePantryIds(quiz.pantry, quiz.pantryCustom), cheaper);
    const boosted = boostAthletePortions(quiz, days);
    days = boosted.days;
    const menu = finalize(quiz, days, options?.menuId ?? crypto.randomUUID(), boosted.portionScale);
    if (!best) best = menu;
    const betterBudget = !menu.overBudget && (best.overBudget || menu.savings >= best.savings || menu.pleasant.length > best.pleasant.length);
    const fewerNotes = menu.validationNotes.length < best.validationNotes.length;
    if (fewerNotes || (menu.validationNotes.length === best.validationNotes.length && betterBudget)) {
      best = menu;
    }
    if (!menu.overBudget && menu.validationNotes.length === 0 && (quiz.mode !== "family" || menu.pleasant.length > 0)) {
      return menu;
    }
    if (!menu.overBudget && menu.validationNotes.length === 0 && cheaper) {
      return menu;
    }
  }

  return best!;
}

export function replaceDish(
  input: QuizAnswers,
  menu: GeneratedMenu,
  dayIndex: number,
  meal: MealId,
): GeneratedMenu {
  const quiz = normalizeQuiz(input);
  const day = menu.days.find((item) => item.dayIndex === dayIndex);
  const current = day?.dishes.find((dish) => dish.meal === meal);
  if (!day || !current) throw new Error("Блюдо не найдено");

  const uniquePool = eligibleRecipes(quiz, meal).filter(
    (recipe) => recipe.id !== current.recipeId && replacementAllowed(menu.days, dayIndex, meal, recipe, false),
  );
  const fallbackPool = eligibleRecipes(quiz, meal).filter(
    (recipe) => recipe.id !== current.recipeId && replacementAllowed(menu.days, dayIndex, meal, recipe, true),
  );
  const pool = uniquePool.length ? uniquePool : fallbackPool;
  if (!pool.length) throw new Error("Нет подходящей замены под ваши ограничения");

  const pantryIds = resolvePantryIds(quiz.pantry, quiz.pantryCustom);
  const portionScale = menu.portionScale || 1;
  const repeatCount = (recipeId: string) =>
    menu.days.reduce((sum, item) => sum + item.dishes.filter((dish) => dish.recipeId === recipeId).length, 0);
  const ranked = pool
    .map((recipe) => {
      const nextDays = replaceDishInDays(menu.days, dayIndex, meal, recipe, quiz, portionScale);
      const shopping = buildShopping(nextDays, pantryIds, quiz.store);
      const repeats = repeatCount(recipe.id);
      const unusedBonus = repeats === 0 ? 90 : repeats === 1 ? 25 : -80;
      const collisionPenalty = sharesGroup(recipe, dayRecipes(day, meal)) ? 70 : 0;
      const budgetPenalty = shopping.total > quiz.budget ? 200 : 0;
      const pleasantBonus = recipe.pleasant && quiz.mode === "family" && shopping.total <= quiz.budget ? 25 : 0;
      const proteinBonus = quiz.mode === "athlete" ? recipe.proteinPerAdult : 0;
      const speedBonus = quiz.mode === "student" && recipe.minutes <= 20 ? 18 : 0;
      const gentleBonus = quiz.mode === "senior" && recipe.gentle ? 16 : 0;
      const gourmetBonus = quiz.mode === "gourmet" && recipe.pleasant ? 12 : 0;
      const holidayBonus = quiz.mode === "holiday" && recipe.pleasant ? 10 : 0;
      const tasteBonus =
        ((quiz.likedRecipeIds ?? []).includes(recipe.id) ? 40 : 0) +
        ((recipe.baseGroups ?? []).some((group) => (quiz.likedGroups ?? []).includes(group)) ? 16 : 0);
      const cheapBonus = quiz.mode === "economy" ? Math.max(0, 30 - shopping.total / 80) : 0;
      const varietyBonus = recipe.name === current.name ? -40 : 12;
      return {
        recipe,
        nextDays,
        total: shopping.total,
        score:
          unusedBonus +
          pleasantBonus +
          gourmetBonus +
          holidayBonus +
          tasteBonus -
          collisionPenalty +
          proteinBonus +
          speedBonus +
          gentleBonus +
          cheapBonus +
          varietyBonus -
          budgetPenalty -
          Math.abs(shopping.total - Math.min(menu.total, quiz.budget * 0.92)) * 0.15,
      };
    })
    .sort((a, b) => b.score - a.score);

  const chosen = ranked[0];
  return finalize(quiz, chosen.nextDays, menu.id, portionScale);
}

export function rebuildCheaper(quiz: QuizAnswers, menuId: string): GeneratedMenu {
  return generateMenu(quiz, { cheaper: true, seed: `${JSON.stringify(quiz)}:cheaper:${Date.now()}`, menuId });
}

export function repriceMenu(input: QuizAnswers, menu: GeneratedMenu): GeneratedMenu {
  const quiz = normalizeQuiz(input);
  return finalize(quiz, menu.days, menu.id, menu.portionScale || 1);
}
