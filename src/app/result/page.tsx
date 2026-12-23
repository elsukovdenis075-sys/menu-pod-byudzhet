"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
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
import { EXAMPLE_MENU_QUIZ } from "@/lib/demo";
import type { GeneratedMenu, MealId, QuizAnswers } from "@/lib/types";

function ResultPageInner() {
  const searchParams = useSearchParams();
  const wantsExample = searchParams.get("example") === "1";
  const [menu, setMenu] = useState<GeneratedMenu | null>(null);
  const [checks, setChecks] = useState<Record<string, boolean>>({});
  const [paid, setPaid] = useState(false);
  const [pantry, setPantry] = useState<string[]>([]);
  const [quiz, setQuiz] = useState<QuizAnswers | null>(null);
  const [error, setError] = useState("");

  async function load(openExample: boolean) {
    let data = getSessionPayload();
    if (openExample && !data.menu) {
      const generated = generateClientMenu({ quiz: EXAMPLE_MENU_QUIZ });
      if (!generated.ok) {
        setError(generated.error || "Не получилось открыть пример меню.");
        return;
      }
      data = getSessionPayload();
    }
    setMenu(data.menu);
    setChecks(data.checks || {});
    setPaid(Boolean(data.session?.paid));
    setPantry(data.session?.quiz?.pantry || []);
    setQuiz(data.session?.quiz || null);
    if (!data.menu) setError("Сначала соберите меню на главной.");
    else setError("");
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial session fetch
    load(wantsExample).catch(() => setError("Не получилось открыть результат."));
  }, [wantsExample]);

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
    const previous = menu?.days.flatMap((day) => day.dishes.map((dish) => dish.recipeId)).join("|");
    const data = generateClientMenu({ rebuild: true });
    if (data.ok) {
      setMenu(data.menu);
      setChecks({});
      setError("");
      const next = data.menu.days.flatMap((day) => day.dishes.map((dish) => dish.recipeId)).join("|");
      return previous !== next;
    }
    setError(data.error);
    return false;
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
          quiz={quiz}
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

export default function ResultPage() {
  return (
    <Suspense
      fallback={
        <main className="site">
          <p className="muted">Открываем результат…</p>
        </main>
      }
    >
      <ResultPageInner />
    </Suspense>
  );
}
