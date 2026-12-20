const HISTORY_KEY = "menu-pod-byudzhet-week-history";
const MAX_WEEKS = 3;

export type WeekHistoryState = {
  weeks: { ids: string[]; at: string }[];
  weekOffset: number;
};

function emptyHistory(): WeekHistoryState {
  return { weeks: [], weekOffset: 0 };
}

export function readWeekHistory(): WeekHistoryState {
  if (typeof window === "undefined") return emptyHistory();
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    if (!raw) return emptyHistory();
    const parsed = JSON.parse(raw) as WeekHistoryState;
    return {
      weeks: Array.isArray(parsed.weeks) ? parsed.weeks.slice(0, MAX_WEEKS) : [],
      weekOffset: Number(parsed.weekOffset) || 0,
    };
  } catch {
    return emptyHistory();
  }
}

export function recentDishIds(history = readWeekHistory()): string[] {
  return [...new Set(history.weeks.flatMap((week) => week.ids))];
}

export function rememberGeneratedWeek(ids: string[], bumpOffset: boolean): WeekHistoryState {
  const current = readWeekHistory();
  const next: WeekHistoryState = {
    weeks: [{ ids: [...new Set(ids)], at: new Date().toISOString() }, ...current.weeks].slice(0, MAX_WEEKS),
    weekOffset: bumpOffset ? current.weekOffset + 1 : current.weekOffset,
  };
  if (typeof window !== "undefined") {
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  }
  return next;
}

export function menuDishIds(days: { dishes: { recipeId: string }[] }[]): string[] {
  return days.flatMap((day) => day.dishes.map((dish) => dish.recipeId));
}
