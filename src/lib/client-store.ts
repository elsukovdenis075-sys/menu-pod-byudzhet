import { config, getPromo, isStoreId, type PlanId, type StoreId } from "@/config";
import { generateLandingCase, isLandingCaseId } from "@/lib/cases";
import { DEMO_QUIZ } from "@/lib/demo";
import { generateMenu, replaceDish, repriceMenu } from "@/lib/engine/generate";
import { matchingPantry } from "@/lib/engine/pantry";
import { menuDishIds, readWeekHistory, recentDishIds, rememberGeneratedWeek } from "@/lib/week-history";
import { addMonths, isEmail } from "@/lib/format";
import { validateQuiz } from "@/lib/quiz";
import type { GeneratedMenu, MealId, QuizAnswers, SessionRecord } from "@/lib/types";

const STORAGE_KEY = "menu-pod-byudzhet-state";

export type AppState = {
  session: SessionRecord;
  menus: GeneratedMenu[];
  checks: Record<string, Record<string, boolean>>;
};

export type SessionPayload = {
  session: {
    id: string;
    paid: boolean;
    plan: PlanId | null;
    email: string | null;
    subscriptionStatus: SessionRecord["subscriptionStatus"];
    nextChargeAt: string | null;
    botToken: string;
    telegramBound: boolean;
    freeGenerationsUsed: number;
    quiz: QuizAnswers | null;
  };
  menu: GeneratedMenu | null;
  history: { id: string; createdAt: string; total: number; savings: number }[];
  checks: Record<string, boolean>;
};

function createSession(): SessionRecord {
  return {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    quiz: null,
    email: null,
    paid: false,
    plan: null,
    subscriptionStatus: "none",
    subscriptionStartedAt: null,
    nextChargeAt: null,
    telegramId: null,
    telegramUsername: null,
    botToken: crypto.randomUUID().replaceAll("-", "").slice(0, 16),
    freeGenerationsUsed: 0,
    lastGenerateAt: null,
  };
}

function emptyState(): AppState {
  return { session: createSession(), menus: [], checks: {} };
}

function readState(): AppState {
  if (typeof window === "undefined") return emptyState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const fresh = emptyState();
      writeState(fresh);
      return fresh;
    }
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed?.session?.id) {
      const fresh = emptyState();
      writeState(fresh);
      return fresh;
    }
    return {
      session: parsed.session,
      menus: Array.isArray(parsed.menus) ? parsed.menus : [],
      checks: parsed.checks && typeof parsed.checks === "object" ? parsed.checks : {},
    };
  } catch {
    const fresh = emptyState();
    writeState(fresh);
    return fresh;
  }
}

function writeState(state: AppState) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  window.dispatchEvent(new Event("menu-pod-byudzhet-state"));
}

function currentMenu(state: AppState): GeneratedMenu | null {
  return state.menus[0] ?? null;
}

function saveMenu(state: AppState, menu: GeneratedMenu): AppState {
  const menus = [menu, ...state.menus.filter((item) => item.id !== menu.id)].slice(0, 12);
  return { ...state, menus };
}

export function getSessionPayload(): SessionPayload {
  const state = readState();
  const menu = currentMenu(state);
  return {
    session: {
      id: state.session.id,
      paid: state.session.paid,
      plan: state.session.plan,
      email: state.session.email,
      subscriptionStatus: state.session.subscriptionStatus,
      nextChargeAt: state.session.nextChargeAt,
      botToken: state.session.botToken,
      telegramBound: Boolean(state.session.telegramId),
      freeGenerationsUsed: state.session.freeGenerationsUsed,
      quiz: state.session.quiz,
    },
    menu,
    history: state.menus.map((item) => ({
      id: item.id,
      createdAt: item.createdAt,
      total: item.total,
      savings: item.savings,
    })),
    checks: menu ? state.checks[menu.id] || {} : {},
  };
}

export function getClientSession(): SessionRecord {
  return readState().session;
}

export function getClientMenu(): GeneratedMenu | null {
  return currentMenu(readState());
}

export function getClientHistory(): GeneratedMenu[] {
  return readState().menus;
}

export function saveClientQuiz(input: unknown): { ok: true; quiz: QuizAnswers } | { ok: false; error: string } {
  const parsed = validateQuiz(input);
  if (!parsed.ok) return parsed;
  const state = readState();
  writeState({ ...state, session: { ...state.session, quiz: parsed.quiz } });
  return parsed;
}

export function openLandingCase(caseId?: string): { ok: true } | { ok: false; error: string } {
  const selected = isLandingCaseId(caseId) ? generateLandingCase(caseId) : { quiz: DEMO_QUIZ, menu: generateMenu(DEMO_QUIZ, { seed: "demo-acceptance-v1", menuId: crypto.randomUUID() }) };
  const state = readState();
  const next = saveMenu(
    {
      ...state,
      session: {
        ...state.session,
        quiz: selected.quiz,
        freeGenerationsUsed: state.session.paid ? state.session.freeGenerationsUsed : Math.max(1, state.session.freeGenerationsUsed),
        lastGenerateAt: new Date().toISOString(),
      },
    },
    selected.menu,
  );
  writeState(next);
  return { ok: true };
}

export function generateClientMenu(input: { quiz?: unknown; cheaper?: boolean; rebuild?: boolean } = {}):
  | { ok: true; menu: GeneratedMenu; reused?: boolean }
  | { ok: false; error: string; status: number } {
  const state = readState();
  const parsed = validateQuiz(input.quiz ?? state.session.quiz);
  if (!parsed.ok) return { ok: false, error: parsed.error, status: 400 };

  const existing = currentMenu(state);
  if (!state.session.paid && state.session.freeGenerationsUsed >= 1 && existing && !input.cheaper && !input.quiz && !input.rebuild) {
    writeState({ ...state, session: { ...state.session, quiz: parsed.quiz } });
    return { ok: true, menu: existing, reused: true };
  }

  const demoSeed = !input.rebuild && JSON.stringify(parsed.quiz) === JSON.stringify(DEMO_QUIZ) ? "demo-acceptance-v1" : null;
  const history = readWeekHistory();
  const bumpOffset = Boolean(input.rebuild || input.cheaper || existing);
  const weekOffset = bumpOffset ? history.weekOffset + 1 : history.weekOffset;
  const currentIds = existing ? menuDishIds(existing.days) : [];
  const recentIds = [...new Set([...recentDishIds(history), ...currentIds])];
  let menu = generateMenu(parsed.quiz, {
    cheaper: Boolean(input.cheaper),
    seed: demoSeed ?? `${state.session.id}:${calendarSafeNow()}:${weekOffset}:${input.rebuild ? "rebuild" : "build"}`,
    recentIds,
    weekOffset,
  });
  if (input.rebuild && existing && sameDishSet(menu, existing)) {
    menu = generateMenu(parsed.quiz, {
      cheaper: Boolean(input.cheaper),
      seed: `${state.session.id}:${calendarSafeNow()}:${weekOffset}:rebuild-retry`,
      recentIds: [...recentIds, ...menuDishIds(menu.days)],
      weekOffset: weekOffset + 1,
    });
  }
  rememberGeneratedWeek(menuDishIds(menu.days), bumpOffset);
  writeState(
    saveMenu(
      {
        ...state,
        session: {
          ...state.session,
          quiz: parsed.quiz,
          freeGenerationsUsed: state.session.paid ? state.session.freeGenerationsUsed : state.session.freeGenerationsUsed + 1,
          lastGenerateAt: new Date().toISOString(),
        },
      },
      menu,
    ),
  );
  return { ok: true, menu };
}

function calendarSafeNow() {
  return Date.now();
}

function sameDishSet(left: GeneratedMenu, right: GeneratedMenu): boolean {
  const a = menuDishIds(left.days).join("|");
  const b = menuDishIds(right.days).join("|");
  return a === b;
}

export function replaceClientDish(dayIndex: number, meal: MealId): { ok: true; menu: GeneratedMenu } | { ok: false; error: string } {
  const state = readState();
  const menu = currentMenu(state);
  if (!state.session.quiz) return { ok: false, error: "Сначала пройдите анкету." };
  if (!menu) return { ok: false, error: "Меню ещё не собрано." };
  try {
    const swapped = replaceDish(state.session.quiz, menu, dayIndex, meal);
    const pantry = matchingPantry(state.session.quiz.pantry, swapped);
    const quiz = { ...state.session.quiz, pantry };
    const next = repriceMenu(quiz, swapped);
    writeState(saveMenu({ ...state, session: { ...state.session, quiz } }, next));
    return { ok: true, menu: next };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Не получилось заменить блюдо." };
  }
}

export function setClientCheck(productId: string, checked: boolean): Record<string, boolean> {
  const state = readState();
  const menu = currentMenu(state);
  if (!menu) return {};
  const nextChecks = { ...(state.checks[menu.id] || {}), [productId]: checked };
  writeState({ ...state, checks: { ...state.checks, [menu.id]: nextChecks } });
  return nextChecks;
}

export function changeClientStore(store: string): { ok: true; menu: GeneratedMenu } | { ok: false; error: string } {
  if (!isStoreId(store)) return { ok: false, error: "Выберите магазин из списка." };
  const state = readState();
  const menu = currentMenu(state);
  if (!state.session.quiz) return { ok: false, error: "Сначала соберите меню." };
  if (!menu) return { ok: false, error: "Меню ещё не собрано." };
  const pantry = matchingPantry(state.session.quiz.pantry, menu);
  const quiz = { ...state.session.quiz, store: store as StoreId, pantry };
  const next = repriceMenu(quiz, menu);
  writeState(saveMenu({ ...state, session: { ...state.session, quiz } }, next));
  return { ok: true, menu: next };
}

export function updateClientPantry(pantry: string[]): { ok: true; menu: GeneratedMenu } | { ok: false; error: string } {
  const state = readState();
  const menu = currentMenu(state);
  if (!state.session.quiz) return { ok: false, error: "Сначала соберите меню." };
  if (!menu) return { ok: false, error: "Меню ещё не собрано." };
  const quiz = { ...state.session.quiz, pantry: matchingPantry(pantry, menu) };
  const next = repriceMenu(quiz, menu);
  writeState(saveMenu({ ...state, session: { ...state.session, quiz } }, next));
  return { ok: true, menu: next };
}

export function payClient(input: {
  plan: PlanId;
  email: string;
  offerAccepted: boolean;
  privacyAccepted: boolean;
  promo?: string;
  outcome: "success" | "fail";
}): { ok: true; botToken: string } | { ok: false; error: string; message?: string } {
  if (!(input.plan in config.prices)) return { ok: false, error: "Выберите тариф." };
  if (!isEmail(input.email)) return { ok: false, error: "Укажите корректный email для чека." };
  if (!input.offerAccepted || !input.privacyAccepted) {
    return { ok: false, error: "Нужно принять оферту и согласие на обработку данных." };
  }
  if (input.promo && !getPromo(input.promo)) {
    return { ok: false, error: "Промокод не найден." };
  }

  const state = readState();
  const email = input.email.trim();
  if (input.outcome === "fail") {
    writeState({ ...state, session: { ...state.session, email } });
    return { ok: false, error: "Оплата не прошла", message: "Тестовая оплата не прошла. Деньги не списаны, можно попробовать ещё раз." };
  }

  writeState({
    ...state,
    session: {
      ...state.session,
      paid: true,
      email,
      plan: input.plan,
      subscriptionStatus: "active",
      subscriptionStartedAt: new Date().toISOString(),
      nextChargeAt: addMonths(new Date().toISOString(), config.plans[input.plan].months),
    },
  });
  return { ok: true, botToken: state.session.botToken };
}

export function updateClientSubscription(action: "cancel" | "resume"): { ok: true } | { ok: false; error: string } {
  const state = readState();
  if (!state.session.paid && action !== "resume") {
    return { ok: false, error: "Подписка ещё не оформлена." };
  }
  writeState({
    ...state,
    session: {
      ...state.session,
      paid: action === "resume" ? true : state.session.paid,
      subscriptionStatus: action === "resume" ? "active" : "canceled",
    },
  });
  return { ok: true };
}

export function saveClientMenu(menu: GeneratedMenu) {
  writeState(saveMenu(readState(), menu));
}

export function markClientGenerated() {
  const state = readState();
  writeState({ ...state, session: { ...state.session, lastGenerateAt: new Date().toISOString() } });
}

