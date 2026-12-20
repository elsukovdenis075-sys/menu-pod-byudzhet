"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BrandBar } from "@/components/BrandBar";
import { generateClientMenu } from "@/lib/client-store";

export default function BuildingPage() {
  const router = useRouter();
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function run() {
      const started = Date.now();
      const data = generateClientMenu();
      const wait = Math.max(0, 1400 - (Date.now() - started));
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
    };
  }, [router]);

  return (
    <main className="phone">
      <BrandBar />
      <section className="card p-6 text-center">
        <div className="mx-auto mb-4 h-14 w-14 animate-pulse rounded-full bg-[var(--accent)]" />
        <h1 className="serif text-[32px] leading-tight">Собираем меню под ваш бюджет</h1>
        <p className="muted mt-3">Сверяем порции, исключения, технику и то, что уже есть дома.</p>
        {error ? <p className="mt-4 font-bold text-[var(--danger)]">{error}</p> : null}
      </section>
    </main>
  );
}
