import type { ReactNode } from "react";
import Link from "next/link";

export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="site">
      <Link href="/" className="mb-3 inline-flex text-sm font-semibold text-[var(--muted)] no-underline">
        ← На главную
      </Link>
      <article className="card legal-doc mx-auto max-w-3xl p-5 text-sm leading-6 md:p-7">
        <h1 className="serif text-[30px] leading-tight">{title}</h1>
        {children}
      </article>
    </main>
  );
}
