"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { handleBotAction, type BotReply } from "@/bot/logic";
import { BrandMark } from "@/components/BrandMark";
import { MessengerNextStep } from "@/components/MessengerNextStep";
import { PromoField } from "@/components/PromoField";
import { ReferralCard } from "@/components/ReferralCard";
import { config, discountedPrice, getPromo } from "@/config";
import { clientBotData } from "@/lib/client-bot";
import { getClientSession } from "@/lib/client-store";
import { formatRub } from "@/lib/format";
import { resolvePromo } from "@/lib/promo";

const ACTION_LABELS: Record<string, string> = {
  my_menu: "Моё меню",
  current: "Моё меню",
  shopping: "Список покупок",
  recipes: "Рецепты",
  rebuild: "Собрать новую неделю",
  subscription: "Подписка",
  help: "Помощь",
  cancel: "Отменить подписку",
  resume: "Возобновить",
  open_pay: "Оформить подписку",
  open_quiz: "Собрать меню",
  open_cabinet: "Кабинет",
  menu_home: "В начало",
  start: "Старт",
};

const HOME_ACTIONS = [
  ["my_menu", "Моё меню"],
  ["shopping", "Список покупок"],
  ["subscription", "Подписка"],
  ["help", "Помощь"],
] as const;

function userLabel(action: string) {
  if (action.startsWith("recipe:")) return "Рецепт";
  return ACTION_LABELS[action] || "Сообщение";
}

function isHomeButtonSet(buttons: { action: string }[]) {
  const home = new Set<string>(HOME_ACTIONS.map(([action]) => action));
  return buttons.length === HOME_ACTIONS.length && buttons.every((button) => home.has(button.action));
}

function BotInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [messages, setMessages] = useState<BotReply[]>([]);
  const [busy, setBusy] = useState(false);
  const [promo, setPromo] = useState("");
  const [showPromo, setShowPromo] = useState(false);

  function go(href?: string) {
    if (!href) return;
    router.push(href);
  }

  async function send(action: string) {
    setBusy(true);
    const session = getClientSession();
    const reply = handleBotAction(session, action, clientBotData(), promo);
    setMessages((prev) => [...prev, { text: userLabel(action) }, reply]);
    setShowPromo(action === "subscription" || action === "open_pay");
    if (reply.href && (action === "open_pay" || action === "open_quiz" || action === "open_cabinet")) {
      go(reply.href);
    }
    setBusy(false);
  }

  useEffect(() => {
    const nextPromo = resolvePromo(searchParams.get("promo"));
    const session = getClientSession();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial local session dialog
    setPromo(nextPromo);
    setMessages([handleBotAction(session, "start", clientBotData(), nextPromo)]);
  }, [searchParams]);

  const applied = getPromo(promo);

  return (
    <main className="site">
      <div className="mx-auto max-w-xl">
        <h1 className="serif text-[32px] leading-tight">Бот {config.brandName}</h1>
        <p className="muted mt-2">Меню и список покупок в Telegram и MAX.</p>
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
                {message.buttons && !isHomeButtonSet(message.buttons) ? (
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
        {showPromo ? (
          <section className="card mt-4 p-4">
            <p className="font-extrabold">Тарифы от 349 ₽</p>
            <ul className="mt-2 grid gap-1 text-sm">
              <li>349 ₽ / мес → {formatRub(discountedPrice("month", promo))}</li>
              <li>790 ₽ / 3 мес → {formatRub(discountedPrice("quarter", promo))}</li>
              <li>1 990 ₽ / год → {formatRub(discountedPrice("year", promo))}</li>
            </ul>
            {applied ? <p className="promo-badge mt-2">Промокод {applied.code} · {applied.label}</p> : null}
            <div className="mt-3">
              <PromoField
                key={promo || "empty"}
                value={promo}
                onApply={(code) => {
                  setPromo(code);
                  const session = getClientSession();
                  setMessages((prev) => [...prev, handleBotAction(session, "subscription", clientBotData(), code)]);
                }}
              />
            </div>
          </section>
        ) : null}
        <div className="bot-actions mt-4">
          {HOME_ACTIONS.map(([action, label]) => (
            <button key={action} type="button" className="btn btn-secondary" disabled={busy} onClick={() => send(action)}>
              {label}
            </button>
          ))}
        </div>
        <div className="mt-4 grid gap-4">
          <MessengerNextStep />
          <ReferralCard />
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
