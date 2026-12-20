"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BrandBar } from "@/components/BrandBar";
import { MenuResult } from "@/components/MenuResult";
import { config } from "@/config";
import { formatDateRu, formatRub } from "@/lib/format";
import type { StoreId } from "@/config";
import {
  changeClientStore,
  generateClientMenu,
  getSessionPayload,
  replaceClientDish,
  setClientCheck,
  updateClientSubscription,
} from "@/lib/client-store";
import type { GeneratedMenu, MealId, PlanId } from "@/lib/types";

export default function CabinetPage() {
  const [menu, setMenu] = useState<GeneratedMenu | null>(null);
  const [checks, setChecks] = useState<Record<string, boolean>>({});
  const [paid, setPaid] = useState(false);
  const [plan, setPlan] = useState<PlanId | null>(null);
  const [status, setStatus] = useState("none");
  const [nextCharge, setNextCharge] = useState<string | null>(null);
  const [history, setHistory] = useState<{ id: string; createdAt: string; total: number }[]>([]);
  const [error, setError] = useState("");

  async function load() {
    const data = getSessionPayload();
    setMenu(data.menu);
    setChecks(data.checks || {});
    setPaid(Boolean(data.session?.paid));
    setPlan(data.session?.plan || null);
    setStatus(data.session?.subscriptionStatus || "none");
    setNextCharge(data.session?.nextChargeAt || null);
    setHistory(data.history || []);
    if (!data.session?.paid) setError("Кабинет открывается после оплаты. Результат анкеты можно смотреть сразу.");
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial cabinet fetch
    load().catch(() => setError("Не получилось открыть кабинет."));
  }, []);

  async function replace(dayIndex: number, meal: MealId) {
    const data = replaceClientDish(dayIndex, meal);
    if (data.ok) setMenu(data.menu);
  }

  async function toggle(productId: string, checked: boolean) {
    setChecks((prev) => ({ ...prev, [productId]: checked }));
    setClientCheck(productId, checked);
  }

  async function changeStore(store: StoreId) {
    const data = changeClientStore(store);
    if (data.ok) setMenu(data.menu);
  }

  async function rebuild() {
    const data = generateClientMenu({ rebuild: true });
    if (data.ok) {
      setMenu(data.menu);
      setChecks({});
    } else setError(data.error);
  }

  async function subscription(action: "cancel" | "resume") {
    updateClientSubscription(action);
    await load();
  }

  return (
    <main className="phone">
      <BrandBar />
      <h1 className="serif text-[32px]">Кабинет</h1>
      {error ? <p className="mt-3 card p-4">{error}</p> : null}
      {paid ? (
        <>
          <section className="card mt-4 p-4">
            <div className="font-extrabold">Подписка {status === "active" ? "активна" : "отменена"}</div>
            {plan ? <p className="mt-1">{config.plans[plan].title} · {formatRub(config.prices[plan])}</p> : null}
            {nextCharge ? <p className="muted text-sm">Следующее списание: {formatDateRu(nextCharge)}</p> : null}
            <p className="muted mt-1 text-sm">Обновление меню: {config.menuUpdateLabel}</p>
            <div className="mt-3 grid gap-2">
              <button type="button" className="btn w-full" onClick={rebuild}>Пересобрать неделю</button>
              {status === "active" ? (
                <button type="button" className="btn btn-secondary w-full" onClick={() => subscription("cancel")}>Отменить подписку</button>
              ) : (
                <button type="button" className="btn btn-secondary w-full" onClick={() => subscription("resume")}>Возобновить</button>
              )}
              <Link href="/bot" className="btn btn-secondary w-full">Открыть в Telegram</Link>
            </div>
          </section>
          {history.length > 1 ? (
            <section className="card mt-4 p-4">
              <div className="font-extrabold">Прошлые меню</div>
              <ul className="mt-2 grid gap-1 text-sm">
                {history.map((item) => (
                  <li key={item.id}>{formatDateRu(item.createdAt)} · {formatRub(item.total)}</li>
                ))}
              </ul>
            </section>
          ) : null}
          {menu ? <div className="mt-4"><MenuResult menu={menu} checks={checks} paid onReplace={replace} onToggle={toggle} onStore={changeStore} /></div> : null}
        </>
      ) : (
        <Link href="/result" className="btn mt-4 w-full">К результату</Link>
      )}
    </main>
  );
}
