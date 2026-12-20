import type { ReactNode } from "react";
import Link from "next/link";
import { BrandBar } from "@/components/BrandBar";

export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="phone">
      <BrandBar />
      <Link href="/" className="mb-3 inline-flex text-sm font-semibold text-[var(--muted)] no-underline">
        ← На главную
      </Link>
      <article className="card legal-doc p-5 text-sm leading-6">
        <h1 className="serif text-[30px] leading-tight">{title}</h1>
        {children}
      </article>
    </main>
  );
}
