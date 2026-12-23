import { getRecipe } from "./catalog/recipes";
import { eligibleRecipes } from "./engine/generate";
import type { MenuModeId, QuizAnswers, Recipe } from "./types";
import { quizForMode } from "./modes";

export type TastePrefs = {
  likedRecipeIds: string[];
  dislikedRecipeIds: string[];
  likedGroups: string[];
  dislikedGroups: string[];
};

export const EMPTY_TASTE: TastePrefs = {
  likedRecipeIds: [],
  dislikedRecipeIds: [],
  likedGroups: [],
  dislikedGroups: [],
};

const TASTE_DECK_SIZE = 10;

const CURATED_DECK: Record<MenuModeId, string[]> = {
  family: [
    "syrniki",
    "omelet-tomato",
    "borscht",
    "chicken-noodle-soup",
    "pasta-chicken-tomato",
    "chicken-pilaf",
    "mashed-cutlets",
    "buckwheat-chicken",
    "salmon-veg",
    "greek-salad",
  ],
  student: [
    "omelet-cheese",
    "omelet-tomato",
    "lavash-chicken-quick",
    "pasta-cheese",
    "student-pasta-egg",
    "french-toast",
    "lazy-dumplings",
    "omelet-dinner",
    "pasta-tomato-quick",
    "chicken-lavash-bake",
  ],
  athlete: [
    "athlete-omelet",
    "athlete-turkey-omelet",
    "athlete-chicken-rice",
    "athlete-turkey-buckwheat",
    "chicken-noodle-soup",
    "buckwheat-chicken",
    "baked-chicken-potato",
    "salmon-veg",
    "athlete-pollock-potato",
    "omelet-tomato",
  ],
  gourmet: [
    "gourmet-syrniki-berries",
    "gourmet-omelet-gouda",
    "gourmet-uzbek-plov",
    "gourmet-beef-stroganoff",
    "gourmet-pasta-pesto-chicken",
    "gourmet-baked-trout",
    "gourmet-chicken-kiev",
    "gourmet-shrimp-greek-salad",
    "gourmet-solyanka",
    "gourmet-salmon-lemon-cream",
  ],
  holiday: [
    "holiday-syrniki-mandarin",
    "holiday-omelet-cheese",
    "holiday-olivier",
    "holiday-greek-salad",
    "holiday-roast-chicken",
    "holiday-baked-salmon",
    "holiday-herring-coat",
    "holiday-blini-sourcream",
    "holiday-chicken-mushroom",
    "holiday-cod-potato",
  ],
  senior: [
    "oats-milk",
    "cottage-bake",
    "cabbage-soup",
    "senior-veg-soup",
    "senior-steamed-cutlet",
    "senior-baked-fish",
    "senior-cottage-casserole",
    "cod-potato",
    "buckwheat-milk",
    "lazy-dumplings",
  ],
  economy: [
    "oats-milk",
    "fried-eggs",
    "pea-soup",
    "cabbage-soup",
    "veg-stew",
    "stewed-cabbage-meat",
    "draniki",
    "lentil-soup",
    "beans-stew",
    "economy-potato-soup",
  ],
};

export function tasteDeckRecipes(mode: MenuModeId, quiz?: Partial<QuizAnswers>): Recipe[] {
  const base = { ...quizForMode(mode), ...quiz, mode };
  const pool = eligibleRecipes(base as QuizAnswers);
  const picked: Recipe[] = [];
  const usedNames = new Set<string>();

  for (const id of CURATED_DECK[mode] ?? CURATED_DECK.family) {
    const recipe = safeRecipe(id);
    if (!recipe || !recipe.modes.includes(mode)) continue;
    if (picked.some((item) => item.id === recipe.id) || usedNames.has(recipe.name)) continue;
    picked.push(recipe);
    usedNames.add(recipe.name);
    if (picked.length === TASTE_DECK_SIZE) return picked;
  }

  const ranked = [...pool].sort((a, b) => Number(b.pleasant) - Number(a.pleasant) || a.minutes - b.minutes);
  for (const recipe of ranked) {
    if (picked.length === TASTE_DECK_SIZE) break;
    if (picked.some((item) => item.id === recipe.id) || usedNames.has(recipe.name)) continue;
    picked.push(recipe);
    usedNames.add(recipe.name);
  }
  return picked.slice(0, TASTE_DECK_SIZE);
}

function safeRecipe(id: string): Recipe | null {
  try {
    return getRecipe(id);
  } catch {
    return null;
  }
}

export function applyTasteVote(prefs: TastePrefs, recipe: Recipe, liked: boolean): TastePrefs {
  const group = recipe.baseGroups[0];
  if (liked) {
    return {
      likedRecipeIds: [...new Set([...prefs.likedRecipeIds, recipe.id])],
      dislikedRecipeIds: prefs.dislikedRecipeIds.filter((id) => id !== recipe.id),
      likedGroups: group ? [...new Set([...prefs.likedGroups, group])] : prefs.likedGroups,
      dislikedGroups: group ? prefs.dislikedGroups.filter((item) => item !== group) : prefs.dislikedGroups,
    };
  }
  return {
    likedRecipeIds: prefs.likedRecipeIds.filter((id) => id !== recipe.id),
    dislikedRecipeIds: [...new Set([...prefs.dislikedRecipeIds, recipe.id])],
    likedGroups: group ? prefs.likedGroups.filter((item) => item !== group) : prefs.likedGroups,
    dislikedGroups: group ? [...new Set([...prefs.dislikedGroups, group])] : prefs.dislikedGroups,
  };
}
