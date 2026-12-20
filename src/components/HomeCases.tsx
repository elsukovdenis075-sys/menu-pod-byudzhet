"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { openLandingCase } from "@/lib/client-store";
import { formatRub } from "@/lib/format";
import type { LandingCaseCard } from "@/lib/cases";

export function HomeCases({ cases }: { cases: LandingCaseCard[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function openCase(id: string) {
    setBusy(id);
    setError("");
    const data = openLandingCase(id);
    if (!data.ok) {
      setBusy(null);
      setError(data.error || "Не получилось открыть пример.");
      return;
    }
    router.push("/result");
  }

  return (
    <div className="grid gap-3">
      {cases.map((item) => (
        <article key={item.id} className="card p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="font-extrabold">{item.title}</div>
              <div className="muted text-sm">{item.subtitle}</div>
            </div>
            <div className="text-right">
              <div className="money font-extrabold">{formatRub(item.total)}</div>
              <div className="muted text-xs">из {formatRub(item.budget)}</div>
            </div>
          </div>
          <p className="mt-2 text-sm">{item.highlight}</p>
          {item.dishes.length ? <p className="muted mt-1 text-sm">{item.dishes.join(" · ")}</p> : null}
          {item.showKbju ? <p className="mt-1 text-sm font-bold">Белок в среднем {item.avgProtein} г в день</p> : null}
          <button type="button" className="btn btn-secondary mt-3 w-full" disabled={busy === item.id} onClick={() => openCase(item.id)}>
            {busy === item.id ? "Открываем пример…" : "Открыть пример"}
          </button>
        </article>
      ))}
      {error ? <p className="text-sm font-bold text-[var(--danger)]">{error}</p> : null}
    </div>
  );
}
