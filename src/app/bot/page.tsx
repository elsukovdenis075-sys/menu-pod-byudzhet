"use client";

import { Suspense, useEffect, useState } from "react";
import { handleBotAction } from "@/bot/logic";
import { BrandBar } from "@/components/BrandBar";
import { config } from "@/config";
import { clientBotData } from "@/lib/client-bot";
import { getClientSession } from "@/lib/client-store";

type Reply = { text: string; buttons?: { label: string; action: string }[] };

function BotInner() {
  const [messages, setMessages] = useState<Reply[]>([]);
  const [busy, setBusy] = useState(false);

  async function send(action: string) {
    setBusy(true);
    const session = getClientSession();
    const reply = handleBotAction(session, action, clientBotData());
    const labels: Record<string, string> = {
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
    };
    setMessages((prev) => [...prev, { text: labels[action] || action }, reply]);
    setBusy(false);
  }

  useEffect(() => {
    const session = getClientSession();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial local session dialog
    setMessages([handleBotAction(session, "start", clientBotData())]);
  }, []);

  return (
    <main className="phone">
      <BrandBar />
      <h1 className="serif text-[32px] leading-tight">Моё меню</h1>
      <p className="muted mt-2 text-sm">
        Здесь тот же диалог, который придёт в личный чат Telegram после оплаты.
      </p>
      <section className="mt-4 rounded-[28px] bg-[#cfe3b8] p-3">
        <div className="mb-3 text-center text-sm font-bold">{config.brandName}</div>
        <div className="grid gap-2">
          {messages.map((message, index) => (
            <div key={`${message.text}-${index}`} className={`tg ${index % 2 === 1 ? "me" : ""}`}>
              {message.text}
              {message.buttons ? (
                <div className="mt-2 grid gap-1">
                  {message.buttons.map((button) => (
                    <button key={button.action + button.label} type="button" className="chip w-full" disabled={busy} onClick={() => send(button.action)}>
                      {button.label}
                    </button>
                  ))}
                </div>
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
    </main>
  );
}

export default function BotPage() {
  return (
    <Suspense fallback={<main className="phone">Открываем моё меню…</main>}>
      <BotInner />
    </Suspense>
  );
}
