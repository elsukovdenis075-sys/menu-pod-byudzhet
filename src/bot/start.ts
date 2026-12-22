import { Bot, InlineKeyboard } from "grammy";
import { publicConfig } from "@/config";
import { listPaidSessions } from "@/lib/db";
import { siteUrl } from "@/lib/paths";
import { handleBotAction } from "./logic";
import { dbBotData, resolveSession } from "./runtime";

type GlobalBot = typeof globalThis & { __familyMenuBotStarted?: boolean };

function replyText(reply: { text: string; href?: string }) {
  if (!reply.href) return reply.text;
  const path = reply.href.startsWith("http") ? reply.href : `${siteUrl()}${reply.href.startsWith("/") ? reply.href : `/${reply.href}`}`;
  return `${reply.text}\n${path}`;
}

function keyboard(buttons?: { label: string; action: string }[]) {
  const kb = new InlineKeyboard();
  if (!buttons?.length) return kb;
  buttons.forEach((button, index) => {
    kb.text(button.label, button.action);
    if (index % 2 === 1) kb.row();
  });
  return kb;
}

export async function startTelegramBot() {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const g = globalThis as GlobalBot;
  if (!token || g.__familyMenuBotStarted) return;
  g.__familyMenuBotStarted = true;

  const bot = new Bot(token);
  const cfg = publicConfig();

  bot.command("start", async (ctx) => {
    const payload = ctx.match?.toString().trim();
    const session = resolveSession({
      telegramId: String(ctx.from?.id ?? ""),
      startToken: payload || undefined,
    });
    const reply = handleBotAction(session, "start", session ? dbBotData(session) : undefined);
    await ctx.reply(replyText(reply), { reply_markup: keyboard(reply.buttons) });
  });

  bot.command("menu", async (ctx) => {
    const session = resolveSession({ telegramId: String(ctx.from?.id ?? "") });
    const reply = handleBotAction(session, "current", session ? dbBotData(session) : undefined);
    await ctx.reply(replyText(reply), { reply_markup: keyboard(reply.buttons) });
  });

  bot.command("cancel", async (ctx) => {
    const session = resolveSession({ telegramId: String(ctx.from?.id ?? "") });
    const reply = handleBotAction(session, "cancel", session ? dbBotData(session) : undefined);
    await ctx.reply(replyText(reply));
  });

  bot.command("help", async (ctx) => {
    const session = resolveSession({ telegramId: String(ctx.from?.id ?? "") });
    const reply = handleBotAction(session, "help", session ? dbBotData(session) : undefined);
    await ctx.reply(replyText(reply));
  });

  bot.on("callback_query:data", async (ctx) => {
    const session = resolveSession({ telegramId: String(ctx.from?.id ?? "") });
    const reply = handleBotAction(session, ctx.callbackQuery.data, session ? dbBotData(session) : undefined);
    await ctx.answerCallbackQuery();
    await ctx.reply(replyText(reply), { reply_markup: keyboard(reply.buttons) });
  });

  bot.catch((error) => {
    console.error("Telegram bot error", error);
  });

  void bot.start({
    onStart: () => {
      console.log(`Telegram bot @${cfg.telegram.botUsername} started`);
    },
  });

  const hour = 60 * 60 * 1000;
  setInterval(async () => {
    const now = new Date();
    if (now.getDay() !== 1 || now.getHours() !== 8) return;
    for (const session of listPaidSessions()) {
      if (!session.telegramId) continue;
      const reply = handleBotAction(session, "update", dbBotData(session));
      try {
        await bot.api.sendMessage(session.telegramId, reply.text);
      } catch (error) {
        console.error("Failed to send weekly menu", error);
      }
    }
  }, hour);
}
