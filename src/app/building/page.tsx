"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { generateClientMenu, getClientSession } from "@/lib/client-store";

export default function BuildingPage() {
  const router = useRouter();
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function run() {
      const started = Date.now();
      const session = getClientSession();
      const data = generateClientMenu({ quiz: session.quiz });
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
    <main className="site">
      <section className="card mx-auto max-w-xl p-6 text-center">
        <div className="mx-auto mb-4 h-14 w-14 animate-pulse rounded-full bg-[var(--accent)]" />
        <h1 className="serif text-[32px] leading-tight">Собираем рацион</h1>
        {error ? <p className="mt-4 font-bold text-[var(--danger)]">{error}</p> : null}
      </section>
    </main>
  );
}
