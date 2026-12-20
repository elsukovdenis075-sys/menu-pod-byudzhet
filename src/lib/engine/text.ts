import { findProductByText, normalize } from "../catalog/products";
import type { Product, Recipe } from "../types";

export function expandNeedles(values: string[]): string[] {
  return values
    .flatMap((value) => value.split(/[,;\n]/))
    .map((value) => normalize(value))
    .filter(Boolean);
}

export function textHits(haystack: string, needles: string[]): boolean {
  const hay = normalize(haystack);
  return needles.some((needle) => needle.length >= 3 && (hay.includes(needle) || needle.includes(hay)));
}

export function recipeBlockedByExclusions(recipe: Recipe, products: Product[], needles: string[]): boolean {
  if (!needles.length) return false;
  if (textHits(recipe.name, needles) || textHits(recipe.description, needles)) return true;
  return products.some(
    (product) =>
      textHits(product.name, needles) || product.aliases.some((alias) => textHits(alias, needles)),
  );
}

export function resolvePantryIds(pantry: string[], custom: string[]): string[] {
  const ids = new Set<string>();
  for (const item of pantry) {
    const product = findProductByText(item) ?? findProductByText(item.replaceAll("_", " "));
    if (product) ids.add(product.id);
    else if (item) ids.add(item);
  }
  for (const item of custom) {
    const product = findProductByText(item);
    if (product) ids.add(product.id);
  }
  return [...ids];
}

export function calendarRotationKey(now = new Date()): string {
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const utc = Date.UTC(year, now.getMonth(), now.getDate());
  const day = new Date(utc).getUTCDay() || 7;
  const thursday = new Date(utc);
  thursday.setUTCDate(thursday.getUTCDate() + 4 - day);
  const yearStart = Date.UTC(thursday.getUTCFullYear(), 0, 1);
  const week = Math.ceil(((thursday.getTime() - yearStart) / 86400000 + 1) / 7);
  return `${year}-m${month}-w${week}`;
}

export function normalizeDishTitle(name: string): string {
  return name.toLowerCase().replaceAll("ё", "е").replace(/\s+/g, " ").trim();
}

export function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function mulberry32(seed: number) {
  let a = seed || 1;
  return function rand() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
