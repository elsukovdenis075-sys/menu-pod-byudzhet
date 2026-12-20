"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BrandBar } from "@/components/BrandBar";
import { MenuResult } from "@/components/MenuResult";
import type { StoreId } from "@/config";
import { changeClientStore, generateClientMenu, getSessionPayload, replaceClientDish, setClientCheck } from "@/lib/client-store";
import type { GeneratedMenu, MealId } from "@/lib/types";

export default function ResultPage() {
  const [menu, setMenu] = useState<GeneratedMenu | null>(null);
  const [checks, setChecks] = useState<Record<string, boolean>>({});
  const [paid, setPaid] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    const data = getSessionPayload();
    setMenu(data.menu);
    setChecks(data.checks || {});
    setPaid(Boolean(data.session?.paid));
    if (!data.menu) setError("Меню ещё не собрано. Пройдите анкету.");
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial session fetch
    load().catch(() => setError("Не получилось открыть результат."));
  }, []);

  async function replace(dayIndex: number, meal: MealId) {
    const data = replaceClientDish(dayIndex, meal);
    if (data.ok) setMenu(data.menu);
  }

  async function toggle(productId: string, checked: boolean) {
    setChecks((prev) => ({ ...prev, [productId]: checked }));
    setClientCheck(productId, checked);
  }

  async function cheaper() {
    const data = generateClientMenu({ cheaper: true });
    if (data.ok) setMenu(data.menu);
  }

  async function changeStore(store: StoreId) {
    const data = changeClientStore(store);
    if (data.ok) setMenu(data.menu);
  }

  return (
    <main className="phone phone-cta">
      <BrandBar />
      {error ? <p className="card p-4">{error}</p> : null}
      {menu ? (
        <>
          <MenuResult menu={menu} checks={checks} paid={paid} onReplace={replace} onToggle={toggle} onCheaper={cheaper} onStore={changeStore} />
          <div className="sticky-cta mt-4">
            {paid ? (
              <>
                <Link href="/cabinet" className="btn w-full">Открыть кабинет</Link>
                <Link href="/bot" className="btn btn-secondary w-full">Открыть в Telegram</Link>
              </>
            ) : (
              <Link href="/checkout" className="btn w-full">Забрать меню и оформить подписку</Link>
            )}
          </div>
        </>
      ) : !error ? (
        <p className="muted">Открываем результат…</p>
      ) : (
        <Link href="/quiz" className="btn mt-4 w-full">К анкете</Link>
      )}
    </main>
  );
}
