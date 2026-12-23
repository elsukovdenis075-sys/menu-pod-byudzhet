import { RECIPES } from "../src/lib/catalog/recipes";
import { generateMenu, replaceDish, repriceMenu } from "../src/lib/engine/generate";
import { menuPantryOptions } from "../src/lib/engine/pantry";
import { quizForMode } from "../src/lib/modes";
import { config } from "../src/config";
import type { GeneratedMenu, MenuModeId } from "../src/lib/types";

function assert(condition: unknown, message: string) {
  if (!condition) throw new Error(message);
}

function dishIds(menu: GeneratedMenu): string[] {
  return menu.days.flatMap((day) => day.dishes.map((dish) => dish.recipeId));
}

function checkWeek(menu: GeneratedMenu, label: string) {
  const ids = dishIds(menu);
  const titles = menu.days.flatMap((day) => day.dishes.map((dish) => dish.name.toLowerCase().replaceAll("ё", "е")));
  assert(new Set(ids).size === ids.length, `${label}: повтор ID блюда внутри недели`);
  assert(new Set(titles).size === titles.length, `${label}: повтор названия блюда внутри недели`);
  for (const day of menu.days) {
    const groups = new Set<string>();
    for (const dish of day.dishes) {
      for (const group of dish.baseGroups) {
        assert(!groups.has(group), `${label}: столкновение основы «${group}» в ${day.dayName} (${dish.name})`);
        groups.add(group);
      }
    }
  }
}

const timeHint = /(\d+\s*(минут|мин)|°C|кипятк|мл|стакан)/i;

for (const recipe of RECIPES) {
  assert(recipe.steps.length >= 3, `${recipe.id}: нужно минимум 3 шага`);
  assert(recipe.baseGroups.length > 0, `${recipe.id}: нет baseGroups`);
  const blob = recipe.steps.join(" ");
  assert(timeHint.test(blob), `${recipe.id}: в шагах нет времени, объёма или температуры`);
}

const modes: MenuModeId[] = ["family", "student", "athlete", "gourmet", "holiday"];
const weekReports: Record<string, string[][]> = {};

for (const mode of modes) {
  const quiz = { ...quizForMode(mode), cookDaysCount: 7, skipDays: [] as number[] };
  const recent: string[] = [];
  const weeks: string[][] = [];
  for (let week = 0; week < 3; week += 1) {
    const menu = generateMenu(quiz, {
      seed: `variety-${mode}`,
      recentIds: recent,
      weekOffset: week,
      now: new Date("2026-12-20T12:00:00Z"),
      menuId: `${mode}-w${week}`,
    });
    checkWeek(menu, `${mode} week ${week + 1}`);
    const ids = dishIds(menu);
    weeks.push(ids);
    recent.push(...ids);

    if (week > 0) {
      const prev = new Set(weeks[week - 1]);
      const overlap = ids.filter((id) => prev.has(id)).length;
      assert(overlap <= Math.floor(ids.length * 0.55), `${mode}: недели ${week} и ${week + 1} слишком похожи (${overlap} общих блюд)`);
    }

    const pantry = menuPantryOptions(menu);
    const needed = new Set(menu.days.flatMap((day) => day.dishes.flatMap((dish) => dish.ingredients.map((item) => item.productId))));
    assert(pantry.all.length === needed.size, `${mode}: динамический список запасов не покрывает все продукты меню`);
    assert(pantry.top.length > 0 && pantry.top.length <= 10, `${mode}: верхние чипы запасов должны быть 1–10`);

    const sample = pantry.top[0];
    const before = menu.total;
    const deducted = repriceMenu({ ...quiz, pantry: [sample.id] }, menu);
    assert(deducted.total < before, `${mode}: отметка «уже есть дома» должна уменьшить сумму`);
    assert(deducted.pantrySavings > 0, `${mode}: должна появиться экономия по запасам`);
    const covered = deducted.shoppingFlat.find((item) => item.productId === sample.id);
    assert(covered && covered.fromPantryQty > 0, `${mode}: запас должен отразиться в списке покупок`);

    const swapped = replaceDish(quiz, menu, menu.days[0].dayIndex, menu.days[0].dishes[0].meal);
    checkWeek(swapped, `${mode} swap week ${week + 1}`);
  }
  weekReports[mode] = weeks;
}

const gourmetRecipes = RECIPES.filter((recipe) => recipe.modes.includes("gourmet"));
assert(gourmetRecipes.length >= 36, `Для режима «Как в ресторане» нужно минимум 36 блюд, получили ${gourmetRecipes.length}`);
assert(gourmetRecipes.filter((recipe) => recipe.meals.includes("breakfast")).length >= 12, "Нужно минимум 12 завтраков для режима «Как в ресторане»");
assert(gourmetRecipes.filter((recipe) => recipe.meals.includes("lunch")).length >= 12, "Нужно минимум 12 обедов для режима «Как в ресторане»");
assert(gourmetRecipes.filter((recipe) => recipe.meals.includes("dinner")).length >= 12, "Нужно минимум 12 ужинов для режима «Как в ресторане»");

const holidayRecipes = RECIPES.filter((recipe) => recipe.modes.includes("holiday"));
assert(holidayRecipes.length >= 36, `Для режима «Новогодний стол» нужно минимум 36 блюд, получили ${holidayRecipes.length}`);
assert(holidayRecipes.filter((recipe) => recipe.meals.includes("breakfast")).length >= 12, "Нужно минимум 12 праздничных завтраков");
assert(holidayRecipes.filter((recipe) => recipe.meals.includes("lunch")).length >= 12, "Нужно минимум 12 праздничных салатов и закусок");
assert(holidayRecipes.filter((recipe) => recipe.meals.includes("dinner")).length >= 12, "Нужно минимум 12 праздничных горячих блюд");

const holidayQuiz = { ...quizForMode("holiday"), cookDaysCount: 7, skipDays: [] as number[] };
const holidayMenu = generateMenu(holidayQuiz, { seed: "holiday-check", menuId: "holiday-check" });
assert(holidayMenu.mode === "holiday", "Новогодний режим должен сохраниться");
assert(holidayMenu.store === "perekrestok", "Новогодний стол по умолчанию считает Перекрёсток");
assert(holidayMenu.days.every((day) => day.dishes.length === 3), "Новогоднее меню должно содержать завтрак, обед и ужин");
assert(holidayMenu.days.every((day) => day.dishes.every((dish) => RECIPES.find((recipe) => recipe.id === dish.recipeId)?.modes.includes("holiday"))), "Новогоднее меню должно брать праздничные блюда");

const excluded = generateMenu(
  {
    ...quizForMode("family"),
    hasAllergies: true,
    allergies: ["lactose"],
    exclusions: ["грибы", "свинина"],
  },
  { seed: "exclude-check", menuId: "exclude-check" },
);
assert(excluded.days.every((day) => day.dishes.length === 3), "После исключений каждый приём пищи должен остаться заполненным");
assert(
  excluded.days.every((day) =>
    day.dishes.every((dish) => {
      const recipe = RECIPES.find((item) => item.id === dish.recipeId);
      return recipe && !recipe.allergens.includes("lactose") && !recipe.ingredients.some((item) => item.productId === "mushrooms" || item.productId === "pork" || item.productId === "bacon" || item.productId === "ham");
    }),
  ),
  "Исключения по молочке, грибам и свинине должны убирать такие блюда",
);

const extraExcluded = generateMenu(
  {
    ...quizForMode("family"),
    hasAllergies: true,
    allergies: ["eggs", "soy"],
    exclusions: ["курица", "говядина", "лук", "чеснок", "лимон", "мандарин", "мёд", "помидор", "томат"],
  },
  { seed: "exclude-extra-check", menuId: "exclude-extra-check" },
);
assert(extraExcluded.days.every((day) => day.dishes.length === 3), "После расширенных исключений каждый приём пищи должен остаться заполненным");
assert(
  extraExcluded.days.every((day) =>
    day.dishes.every((dish) => {
      const recipe = RECIPES.find((item) => item.id === dish.recipeId);
      const blocked = new Set(["eggs", "chicken", "thighs", "liver", "beef", "onion", "garlic", "lemon", "mandarin", "honey", "soy_sauce", "tomato", "tomato_paste", "mayo"]);
      return recipe && !recipe.allergens.includes("eggs") && !recipe.allergens.includes("soy") && !recipe.ingredients.some((item) => blocked.has(item.productId));
    }),
  ),
  "Расширенные исключения должны убирать яйца, курицу, говядину, лук, чеснок, цитрусовые, мёд, сою и томаты",
);

assert(config.stores.length === 16, `Ожидали 16 магазинов, получили ${config.stores.length}`);
const family = generateMenu(quizForMode("family"), { seed: "store-check", menuId: "store-check" });
const totals = config.stores.map((store) => repriceMenu({ ...quizForMode("family"), store: store.id }, family).total);
assert(new Set(totals).size >= 8, "Пересчёт по сетям должен давать разные суммы");
const svetofor = repriceMenu({ ...quizForMode("family"), store: "svetofor" }, family);
const perekrestok = repriceMenu({ ...quizForMode("family"), store: "perekrestok" }, family);
assert(svetofor.total < perekrestok.total, "Светофор должен быть дешевле Перекрёстка");

const gourmetMenu = generateMenu(quizForMode("gourmet"), { seed: "store-check-gourmet", menuId: "store-check-gourmet" });
assert(gourmetMenu.days.every((day) => day.dishes.length === 3), "Гурман-меню должно содержать завтрак, обед и ужин");
const gourmetTotals = config.stores.map((store) => repriceMenu({ ...quizForMode("gourmet"), store: store.id }, gourmetMenu).total);
assert(gourmetTotals.every((total) => total > 0), "Пересчёт гурман-меню должен работать во всех 16 магазинах");
assert(new Set(gourmetTotals).size >= 8, "Пересчёт гурман-меню по сетям должен давать разные суммы");

console.log(
  JSON.stringify(
    {
      recipes: RECIPES.length,
      stores: config.stores.map((store) => ({ id: store.id, factor: store.factor })),
      weeks: Object.fromEntries(Object.entries(weekReports).map(([mode, weeks]) => [mode, weeks.map((ids) => ids.length)])),
    },
    null,
    2,
  ),
);
