"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { handleBotAction, type BotReply } from "@/bot/logic";
import { BrandMark } from "@/components/BrandMark";
import { config } from "@/config";
import { clientBotData } from "@/lib/client-bot";
import { getClientSession } from "@/lib/client-store";

const ACTION_LABELS: Record<string, string> = {
  current: "Текущее меню",
  shopping: "Список покупок",
  recipes: "Рецепты",
  rebuild: "Пересобрать неделю",
  history: "История",
  subscription: "Подписка",
  update: "Обновление меню",
  channel: "Канал",
  help: "Помощь",
  cancel: "Отменить подписку",
  resume: "Возобновить",
  open_pay: "Оформить подписку",
  open_quiz: "Собрать меню",
  open_cabinet: "Кабинет",
  menu_home: "В начало",
  start: "Старт",
};

function userLabel(action: string) {
  if (action.startsWith("recipe:")) return "Рецепт";
  return ACTION_LABELS[action] || "Сообщение";
}

function BotInner() {
  const router = useRouter();
  const [messages, setMessages] = useState<BotReply[]>([]);
  const [busy, setBusy] = useState(false);

  function go(href?: string) {
    if (!href) return;
    router.push(href);
  }

  async function send(action: string) {
    setBusy(true);
    const session = getClientSession();
    const reply = handleBotAction(session, action, clientBotData());
    setMessages((prev) => [...prev, { text: userLabel(action) }, reply]);
    if (reply.href && (action === "open_pay" || action === "open_quiz" || action === "open_cabinet")) {
      go(reply.href);
    }
    setBusy(false);
  }

  useEffect(() => {
    const session = getClientSession();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial local session dialog
    setMessages([handleBotAction(session, "start", clientBotData())]);
  }, []);

  return (
    <main className="site">
      <div className="mx-auto max-w-xl">
        <h1 className="serif text-[32px] leading-tight">Бот {config.brandName}</h1>
        <p className="muted mt-2">
          Демо-чат сервиса. {config.messengers.availability} Поддержка: {config.legal.supportTelegram}.
        </p>
        <section className="bot-shell mt-4 p-3">
          <div className="bot-head">
            <BrandMark size={36} />
            <div>
              <div className="text-sm font-extrabold">{config.brandName}</div>
              <div className="muted text-xs">Telegram и MAX</div>
            </div>
          </div>
          <div className="mt-3 grid gap-2">
            {messages.map((message, index) => (
              <div key={`${message.text}-${index}`} className={`tg ${index % 2 === 1 ? "me" : ""}`}>
                {message.text}
                {message.buttons ? (
                  <div className="mt-2 grid gap-1">
                    {message.buttons.map((button) => (
                      <button
                        key={button.action + button.label}
                        type="button"
                        className="chip w-full"
                        disabled={busy}
                        onClick={() => send(button.action)}
                      >
                        {button.label}
                      </button>
                    ))}
                  </div>
                ) : null}
                {message.href ? (
                  <button type="button" className="btn mt-2 w-full" onClick={() => go(message.href)}>
                    Открыть страницу
                  </button>
                ) : null}
              </div>
            ))}
          </div>
        </section>
        <div className="mt-4 grid grid-cols-2 gap-2">
          {[
            ["current", "Меню"],
            ["shopping", "Покупки"],
            ["recipes", "Рецепты"],
            ["rebuild", "Пересобрать"],
            ["history", "История"],
            ["subscription", "Подписка"],
            ["update", "Обновление"],
            ["channel", "Канал"],
            ["help", "Помощь"],
            ["cancel", "Отменить"],
          ].map(([action, label]) => (
            <button key={action} type="button" className="btn btn-secondary" disabled={busy} onClick={() => send(action)}>
              {label}
            </button>
          ))}
        </div>
      </div>
    </main>
  );
}

export default function BotPage() {
  return (
    <Suspense fallback={<main className="site">Открываем чат…</main>}>
      <BotInner />
    </Suspense>
  );
}
