import { DIET_FILTERS, type AllergenId, type DietFilterId, type QuizAnswers } from "./types";

export function applyDietFilters(quiz: QuizAnswers, selected: DietFilterId[]): QuizAnswers {
  const chosen = DIET_FILTERS.filter((item) => selected.includes(item.id));
  const allergies = new Set<AllergenId>(quiz.allergies);
  const exclusions = new Set(quiz.exclusions);
  for (const item of chosen) {
    for (const allergen of item.allergens) allergies.add(allergen);
    for (const exclusion of item.exclusions) exclusions.add(exclusion);
  }
  return {
    ...quiz,
    hasAllergies: allergies.size > 0 || quiz.hasAllergies,
    allergies: [...allergies],
    exclusions: [...exclusions],
  };
}

export function selectedDietFilters(quiz: Pick<QuizAnswers, "allergies" | "exclusions" | "hasAllergies">): DietFilterId[] {
  return DIET_FILTERS.filter((item) => {
    const allergenHit = item.allergens.length > 0 && item.allergens.every((allergen) => quiz.allergies.includes(allergen));
    const exclusionHit = item.exclusions.some((exclusion) =>
      quiz.exclusions.some((value) => value.toLowerCase().includes(exclusion.toLowerCase()) || exclusion.toLowerCase().includes(value.toLowerCase())),
    );
    return allergenHit || exclusionHit;
  }).map((item) => item.id);
}

export function dietFilterLabels(ids: DietFilterId[]): string[] {
  return DIET_FILTERS.filter((item) => ids.includes(item.id)).map((item) => item.label);
}
