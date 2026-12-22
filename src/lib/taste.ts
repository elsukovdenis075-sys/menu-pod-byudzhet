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

export function tasteDeckRecipes(mode: MenuModeId, quiz?: Partial<QuizAnswers>): Recipe[] {
  const base = { ...quizForMode(mode), ...quiz, mode };
  const pool = eligibleRecipes(base as QuizAnswers);
  const picked: Recipe[] = [];
  const usedGroups = new Set<string>();
  const ranked = [...pool].sort((a, b) => Number(b.pleasant) - Number(a.pleasant) || a.minutes - b.minutes);
  for (const meal of ["breakfast", "lunch", "dinner"] as const) {
    const recipe = ranked.find((item) => item.meals.includes(meal) && !picked.some((pickedItem) => pickedItem.id === item.id));
    if (!recipe) continue;
    picked.push(recipe);
    usedGroups.add(recipe.baseGroups[0] ?? recipe.id);
  }
  for (const recipe of ranked) {
    if (picked.length === 5) break;
    if (picked.some((item) => item.id === recipe.id)) continue;
    const group = recipe.baseGroups[0] ?? recipe.id;
    if (usedGroups.has(group)) continue;
    picked.push(recipe);
    usedGroups.add(group);
  }
  return picked.slice(0, 5);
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
