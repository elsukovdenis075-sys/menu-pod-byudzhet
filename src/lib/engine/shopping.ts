import { getStore } from "../../config";
import { getProduct } from "../catalog/products";
import { formatQty } from "../format";
import {
  DEPARTMENT_TITLES,
  STORE_AISLE_ORDER,
  storeAisleId,
  type MenuDay,
  type ShoppingGroup,
  type ShoppingItem,
} from "../types";

type NeedMap = Map<string, number>;

function unitPrice(productId: string, qty: number, factor = 1): number {
  const product = getProduct(productId);
  const base = product.unit === "pcs" ? qty * product.price : (qty / 1000) * product.price;
  return base * factor;
}

function roundPurchase(productId: string, qty: number): number {
  if (qty <= 0) return 0;
  const product = getProduct(productId);
  const packs = Math.ceil(qty / product.pack - 1e-9);
  return packs * product.pack;
}

export function collectNeeds(days: MenuDay[]): NeedMap {
  const needs: NeedMap = new Map();
  for (const day of days) {
    for (const dish of day.dishes) {
      for (const ingredient of dish.ingredients) {
        needs.set(ingredient.productId, (needs.get(ingredient.productId) ?? 0) + ingredient.qty);
      }
    }
  }
  return needs;
}

export function buildShopping(days: MenuDay[], pantryIds: string[], storeId?: string): {
  groups: ShoppingGroup[];
  flat: ShoppingItem[];
  total: number;
  pantrySavings: number;
  pantryUsed: { productId: string; name: string; saved: number }[];
} {
  const needs = collectNeeds(days);
  const pantry = new Set(pantryIds);
  const factor = getStore(storeId).factor;
  const flat: ShoppingItem[] = [];
  const pantryUsed: { productId: string; name: string; saved: number }[] = [];
  let total = 0;
  let pantrySavings = 0;

  const withoutPantryCost = [...needs.entries()].reduce((sum, [id, qty]) => {
    return sum + unitPrice(id, roundPurchase(id, qty), factor);
  }, 0);

  for (const [productId, needed] of needs) {
    const product = getProduct(productId);
    const fromPantryQty = pantry.has(productId) ? needed : 0;
    const remaining = Math.max(0, needed - fromPantryQty);
    const buyQty = roundPurchase(productId, remaining);
    const price = unitPrice(productId, buyQty, factor);
    const saved = fromPantryQty > 0 ? unitPrice(productId, roundPurchase(productId, needed), factor) - price : 0;

    if (fromPantryQty > 0 && saved > 0.5) {
      pantryUsed.push({ productId, name: product.name, saved: Math.round(saved) });
      pantrySavings += saved;
    }

    if (buyQty <= 0 && fromPantryQty <= 0) continue;

    total += price;
    flat.push({
      productId,
      name: product.name,
      qty: buyQty,
      unit: product.unit,
      displayQty: buyQty > 0 ? formatQty(buyQty, product.unit) : formatQty(needed, product.unit),
      price: Math.round(price),
      department: product.department,
      pleasant: product.pleasant,
      fromPantryQty,
      pantrySaved: Math.round(saved),
    });
  }

  pantrySavings = Math.max(0, Math.round(withoutPantryCost - total));

  const groups: ShoppingGroup[] = STORE_AISLE_ORDER
    .map((department) => {
      const items = flat
        .filter((item) => storeAisleId(item.department) === department)
        .sort((a, b) => Number(a.qty <= 0) - Number(b.qty <= 0) || a.name.localeCompare(b.name, "ru"));
      return {
        department,
        title: DEPARTMENT_TITLES[department],
        items,
        sum: items.reduce((sum, item) => sum + item.price, 0),
      };
    })
    .filter((group) => group.items.length > 0);

  return {
    groups,
    flat: groups.flatMap((group) => group.items),
    total: Math.round(total),
    pantrySavings: Math.round(pantrySavings),
    pantryUsed: pantryUsed.sort((a, b) => b.saved - a.saved),
  };
}

export function estimateRecipeCost(
  recipeIngredients: { productId: string; qty: number }[],
  portions: number,
  storeId?: string,
): number {
  const factor = getStore(storeId).factor;
  return recipeIngredients.reduce((sum, ingredient) => {
    return sum + unitPrice(ingredient.productId, ingredient.qty * portions, factor);
  }, 0);
}

export function shoppingMessage(
  brand: string,
  budget: number,
  total: number,
  groups: ShoppingGroup[],
  storeTitle?: string,
  priceNote?: string,
): string {
  const lines = [
    `Список покупок — ${brand}`,
    storeTitle ? `Магазин: ${storeTitle}` : "",
    `Бюджет: ${Math.round(budget).toLocaleString("ru-RU")} ₽`,
    `Сумма: ${Math.round(total).toLocaleString("ru-RU")} ₽`,
    priceNote ?? "",
    "",
  ].filter((line, index, all) => line !== "" || all[index - 1] !== "");
  for (const group of groups) {
    lines.push(group.title);
    for (const item of group.items) {
      lines.push(`☐ ${item.name} — ${item.displayQty} — ${item.price.toLocaleString("ru-RU")} ₽`);
    }
    lines.push("");
  }
  lines.push(`Собрано в ${brand} под бюджет ${Math.round(budget).toLocaleString("ru-RU")} ₽ — https://t.me/racio_menu_bot`);
  return lines.join("\n").trim();
}
