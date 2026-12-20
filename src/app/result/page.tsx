"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MenuResult } from "@/components/MenuResult";
import type { StoreId } from "@/config";
import {
  changeClientStore,
  generateClientMenu,
  getSessionPayload,
  replaceClientDish,
  setClientCheck,
  updateClientPantry,
} from "@/lib/client-store";
import type { GeneratedMenu, MealId } from "@/lib/types";

export default function ResultPage() {
  const [menu, setMenu] = useState<GeneratedMenu | null>(null);
  const [checks, setChecks] = useState<Record<string, boolean>>({});
  const [paid, setPaid] = useState(false);
  const [pantry, setPantry] = useState<string[]>([]);
  const [error, setError] = useState("");

  async function load() {
    const data = getSessionPayload();
    setMenu(data.menu);
    setChecks(data.checks || {});
    setPaid(Boolean(data.session?.paid));
    setPantry(data.session?.quiz?.pantry || []);
    if (!data.menu) setError("Сначала соберите меню на главной.");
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

  async function rebuild() {
    const data = generateClientMenu({ rebuild: true });
    if (data.ok) {
      setMenu(data.menu);
      setChecks({});
      setError("");
    } else {
      setError(data.error);
    }
  }

  async function changeStore(store: StoreId) {
    const data = changeClientStore(store);
    if (data.ok) setMenu(data.menu);
  }

  async function changePantry(next: string[]) {
    const data = updateClientPantry(next);
    if (data.ok) {
      setPantry(next);
      setMenu(data.menu);
    }
  }

  return (
    <main className="site">
      {error ? <p className="card p-4">{error}</p> : null}
      {menu ? (
        <MenuResult
          menu={menu}
          checks={checks}
          paid={paid}
          pantry={pantry}
          onReplace={replace}
          onToggle={toggle}
          onCheaper={cheaper}
          onRebuild={rebuild}
          onStore={changeStore}
          onPantry={changePantry}
        />
      ) : !error ? (
        <p className="muted">Открываем результат…</p>
      ) : (
        <Link href="/" className="btn mt-4">
          На главную
        </Link>
      )}
    </main>
  );
}
