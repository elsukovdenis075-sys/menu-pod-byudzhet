import { getProduct } from "../catalog/products";
import type { GeneratedMenu } from "../types";
import { collectNeeds } from "./shopping";

export type PantryOption = {
  id: string;
  label: string;
  cost: number;
};

const STAPLE_BOOST = new Set(["chicken", "thighs", "potato", "beans", "eggs", "milk", "onion", "carrot", "buckwheat", "rice", "oats", "cabbage"]);

export function menuPantryOptions(menu: GeneratedMenu): { top: PantryOption[]; all: PantryOption[] } {
  const needs = collectNeeds(menu.days);
  const all = [...needs.entries()]
    .map(([id, qty]) => {
      const product = getProduct(id);
      const cost = product.unit === "pcs" ? qty * product.price : (qty / 1000) * product.price;
      const staple = STAPLE_BOOST.has(id) ? cost * 0.15 : 0;
      return { id, label: product.name, cost: cost + staple, rawCost: cost };
    })
    .sort((a, b) => b.cost - a.cost || a.label.localeCompare(b.label, "ru"))
    .map(({ id, label, rawCost }) => ({ id, label, cost: rawCost }));

  return { top: all.slice(0, 10), all };
}

export function matchingPantry(pantry: string[], menu: GeneratedMenu): string[] {
  const ids = new Set(menu.shoppingFlat.map((item) => item.productId));
  for (const day of menu.days) {
    for (const dish of day.dishes) {
      for (const ingredient of dish.ingredients) ids.add(ingredient.productId);
    }
  }
  return pantry.filter((id) => ids.has(id));
}
