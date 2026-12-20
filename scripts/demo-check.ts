import { LANDING_CASES, generateLandingCase } from "../src/lib/cases";
import { DEMO_QUIZ } from "../src/lib/demo";
import { generateMenu, replaceDish } from "../src/lib/engine/generate";
import { resolvePantryIds } from "../src/lib/engine/text";
import { getRecipe } from "../src/lib/catalog/recipes";
import { repriceMenu } from "../src/lib/engine/generate";

function assert(condition: unknown, message: string) {
  if (!condition) throw new Error(message);
}

const menu = generateMenu(DEMO_QUIZ, { seed: "demo-acceptance-v1", menuId: "demo-menu" });
const blob = JSON.stringify(menu).toLowerCase().replaceAll("ё", "е");

assert(menu.total > 0, "Сумма должна быть посчитана");
assert(menu.mode === "family", "Демо должно остаться семейным режимом");
assert(menu.store === "chizhik", "Демо должно считать цены Чижика");
assert(menu.storeTitle === "Чижик", "В меню должно быть название сети");
assert(menu.priceNote.includes("Чижик") && menu.priceNote.includes("5–10%"), "Нужна честная пометка по ценам и КБЖУ");
const pyaterochka = repriceMenu({ ...DEMO_QUIZ, store: "pyaterochka" }, menu);
const perekrestok = repriceMenu({ ...DEMO_QUIZ, store: "perekrestok" }, menu);
assert(pyaterochka.total > menu.total, "Пятёрочка должна быть дороже Чижика на том же списке");
assert(perekrestok.total > pyaterochka.total, "Перекрёсток должен быть дороже Пятёрочки на том же списке");
assert(pyaterochka.days[0].dishes[0].recipeId === menu.days[0].dishes[0].recipeId, "Смена сети не должна менять блюда");
assert(menu.days.length === 6, `Ожидали 6 дней готовки, получили ${menu.days.length}`);
assert(menu.days.every((day) => day.dishes.length === 3), "В каждом дне должны быть завтрак, обед и ужин");
assert(menu.shopping.length >= 3, "Список должен быть разбит по отделам");
assert(!blob.includes("соленые огурцы") && !menu.shoppingFlat.some((item) => item.productId === "pickles"), "Солёные огурцы не должны попасть в меню");
assert(!menu.shoppingFlat.some((item) => item.productId === "honey") && !menu.days.some((day) => day.dishes.some((dish) => dish.recipeId === "honey-pancakes" || dish.recipeId === "rassolnik")), "Мёд и рассольник должны быть исключены");
assert(menu.pantrySavings > 0, "Домашние запасы должны дать экономию в рублях");
assert(menu.days.every((day) => day.dishes.every((dish) => getRecipe(dish.recipeId).modes.includes("family"))), "Семейное демо должно брать семейные блюда");

const pantry = resolvePantryIds(DEMO_QUIZ.pantry, DEMO_QUIZ.pantryCustom);
for (const id of pantry) {
  const item = menu.shoppingFlat.find((row) => row.productId === id);
  if (item) {
    assert(item.fromPantryQty > 0, `Запас ${id} должен быть учтён`);
  }
}

const first = menu.days[0].dishes[0];
const replaced = replaceDish(DEMO_QUIZ, menu, menu.days[0].dayIndex, first.meal);
assert(replaced.days[0].dishes[0].recipeId !== first.recipeId, "Замена блюда должна подобрать другую позицию");
assert(replaced.total > 0, "После замены сумма должна пересчитаться");
assert(getRecipe(replaced.days[0].dishes[0].recipeId).modes.includes("family"), "Замена должна остаться в семейном режиме");

const modeReports = LANDING_CASES.filter((item) => item.id !== "family").map((item) => {
  const generated = generateLandingCase(item.id);
  const dishes = generated.menu.days.flatMap((day) => day.dishes);
  assert(generated.menu.mode === item.mode, `${item.id}: режим должен сохраниться`);
  assert(dishes.length > 0, `${item.id}: меню не должно быть пустым`);
  assert(
    dishes.every((dish) => getRecipe(dish.recipeId).modes.includes(item.mode)),
    `${item.id}: все блюда должны быть из выбранного режима`,
  );
  if (item.mode === "student") {
    assert(dishes.every((dish) => dish.minutes <= 25), "Студенческие блюда должны быть быстрыми");
    assert(generated.quiz.adults === 1, "Студенческий кейс рассчитан на одного человека");
  }
  if (item.mode === "athlete") {
    assert(generated.menu.showKbju, "Спортивный режим должен показывать КБЖУ");
    assert(generated.menu.avgProtein >= 70, `Спортсмену нужен высокий белок, получили ${generated.menu.avgProtein}`);
  }
  if (item.mode === "senior") {
    assert(dishes.every((dish) => !getRecipe(dish.recipeId).fried), "Щадящий режим не должен предлагать жареное");
  }
  if (item.mode === "economy") {
    assert(generated.menu.pleasant.length === 0, "В максимальной экономии не должно быть блока вкусного апсейла");
  }
  const swap = replaceDish(generated.quiz, generated.menu, generated.menu.days[0].dayIndex, generated.menu.days[0].dishes[0].meal);
  assert(getRecipe(swap.days[0].dishes[0].recipeId).modes.includes(item.mode), `${item.id}: замена должна уважать режим`);
  return {
    id: item.id,
    total: generated.menu.total,
    budget: generated.menu.budget,
    savings: generated.menu.savings,
    overBudget: generated.menu.overBudget,
    avgProtein: generated.menu.avgProtein,
    dishes: dishes.map((dish) => dish.name),
    notes: generated.menu.validationNotes,
  };
});

console.log(
  JSON.stringify(
    {
      family: {
        total: menu.total,
        budget: menu.budget,
        savings: menu.savings,
        monthlySavings: menu.monthlySavings,
        pantrySavings: menu.pantrySavings,
        overBudget: menu.overBudget,
        pleasant: menu.pleasant,
        departments: menu.shopping.map((group) => group.title),
        dishes: menu.days.flatMap((day) => day.dishes.map((dish) => dish.name)),
        replaced: replaced.days[0].dishes[0].name,
        replacedTotal: replaced.total,
        notes: menu.validationNotes,
      },
      modes: modeReports,
    },
    null,
    2,
  ),
);

if (menu.overBudget || modeReports.some((item) => item.overBudget)) {
  console.warn("Один из сценариев не уложился в бюджет — проверьте цены и генератор.");
  process.exitCode = 2;
}
