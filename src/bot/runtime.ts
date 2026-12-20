import {
  bindTelegram,
  cancelSubscription,
  getCurrentMenu,
  getMenuHistory,
  getSession,
  getSessionByBotToken,
  getSessionByTelegramId,
  markGenerated,
  resumeSubscription,
  saveMenu,
} from "@/lib/db";
import type { SessionRecord } from "@/lib/types";
import type { BotData } from "./logic";

export function resolveSession(input: { telegramId?: string; startToken?: string; sessionId?: string }): SessionRecord | null {
  if (input.startToken) {
    const byToken = getSessionByBotToken(input.startToken);
    if (byToken) {
      if (input.telegramId) bindTelegram(byToken.id, input.telegramId);
      return getSession(byToken.id);
    }
  }
  if (input.telegramId) {
    const bound = getSessionByTelegramId(input.telegramId);
    if (bound) return bound;
  }
  if (input.sessionId) return getSession(input.sessionId);
  return null;
}

export function dbBotData(session: SessionRecord): BotData {
  return {
    getCurrentMenu: () => getCurrentMenu(session.id),
    getMenuHistory: () => getMenuHistory(session.id),
    saveMenu: (menu) => saveMenu(session.id, menu, true),
    markGenerated: () => markGenerated(session.id, false),
    cancelSubscription: () => {
      cancelSubscription(session.id);
      return getSession(session.id);
    },
    resumeSubscription: () => {
      resumeSubscription(session.id);
      return getSession(session.id);
    },
  };
}
