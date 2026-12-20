"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { BrandBar } from "@/components/BrandBar";

function FailInner() {
  const params = useSearchParams();
  return (
    <main className="phone">
      <BrandBar />
      <section className="card p-5">
        <h1 className="serif text-[32px] leading-tight">Оплата не прошла</h1>
        <p className="mt-3">{params.get("message") || "Деньги не списаны. Можно попробовать ещё раз."}</p>
        <Link href="/checkout" className="btn mt-5 w-full">Вернуться к оплате</Link>
      </section>
    </main>
  );
}

export default function FailPage() {
  return (
    <Suspense fallback={<main className="phone">Проверяем оплату…</main>}>
      <FailInner />
    </Suspense>
  );
}
