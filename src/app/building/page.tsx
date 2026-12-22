"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { generateClientMenu, getClientSession } from "@/lib/client-store";

const STEPS = [
  "Подбираем блюда без повторов",
  "Считаем порции и цены в магазине",
  "Собираем список покупок",
];

export default function BuildingPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [step, setStep] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const timers = [
      window.setTimeout(() => setStep(1), 400),
      window.setTimeout(() => setStep(2), 800),
      window.setTimeout(() => setStep(3), 1200),
    ];

    async function run() {
      const started = Date.now();
      const session = getClientSession();
      const data = generateClientMenu({ quiz: session.quiz });
      const wait = Math.max(0, 1200 - (Date.now() - started));
      await new Promise((resolve) => setTimeout(resolve, wait));
      if (cancelled) return;
      if (!data.ok) {
        setError(data.error || "Не получилось собрать меню.");
        return;
      }
      router.replace("/result");
    }
    run().catch(() => setError("Связь пропала. Попробуйте ещё раз."));
    return () => {
      cancelled = true;
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [router]);

  return (
    <main className="site">
      <section className="card mx-auto max-w-xl p-6">
        <h1 className="serif text-center text-[32px] leading-tight">Собираем рацион</h1>
        <ol className="gen-steps mt-5">
          {STEPS.map((label, index) => {
            const done = step > index;
            const active = step === index;
            return (
              <li key={label} className={`${done ? "is-done" : ""} ${active ? "is-active" : ""}`}>
                <span className="gen-check" aria-hidden="true">
                  {done ? "✓" : index + 1}
                </span>
                <span>{label}</span>
              </li>
            );
          })}
        </ol>
        {error ? <p className="mt-4 text-center font-bold text-[var(--danger)]">{error}</p> : null}
      </section>
    </main>
  );
}
