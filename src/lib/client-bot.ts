import type { BotData } from "@/bot/logic";
import {
  getClientHistory,
  getClientMenu,
  getClientSession,
  markClientGenerated,
  saveClientMenu,
  updateClientSubscription,
} from "@/lib/client-store";

export function clientBotData(): BotData {
  return {
    getCurrentMenu: () => getClientMenu(),
    getMenuHistory: () => getClientHistory(),
    saveMenu: (menu) => saveClientMenu(menu),
    markGenerated: () => markClientGenerated(),
    cancelSubscription: () => {
      updateClientSubscription("cancel");
      return getClientSession();
    },
    resumeSubscription: () => {
      updateClientSubscription("resume");
      return getClientSession();
    },
  };
}
