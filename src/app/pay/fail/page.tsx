"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

function FailInner() {
  const params = useSearchParams();
  return (
    <main className="site">
      <section className="card mx-auto max-w-xl p-5">
        <h1 className="serif text-[32px] leading-tight">Оплата не прошла</h1>
        <p className="mt-3">{params.get("message") || "Деньги не списаны."}</p>
        <Link href="/checkout" className="btn mt-5 w-full">Попробовать ещё раз</Link>
      </section>
    </main>
  );
}

export default function FailPage() {
  return (
    <Suspense fallback={<main className="site">Проверяем оплату…</main>}>
      <FailInner />
    </Suspense>
  );
}
