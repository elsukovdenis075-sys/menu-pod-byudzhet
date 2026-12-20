"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { config } from "@/config";
import { MENU_MODES } from "@/lib/modes";
import type { MenuModeId } from "@/lib/types";

export function HomeHero() {
  const router = useRouter();
  const [mode, setMode] = useState<MenuModeId>("family");
  const current = MENU_MODES.find((item) => item.id === mode) ?? MENU_MODES[0];

  return (
    <section className="card p-5">
      <p className="text-sm font-extrabold uppercase tracking-[0.14em] text-[var(--accent)]">На неделю вперёд</p>
      <h1 className="serif mt-3 text-[34px] leading-[1.05]">{config.landing.offer}</h1>
      <p className="muted mt-4 text-[16px] leading-6">{config.landing.offerLead}</p>

      <p className="mt-5 text-sm font-extrabold">Для кого собираем меню?</p>
      <div className="mt-3 grid gap-2">
        {MENU_MODES.map((item) => {
          const on = item.id === mode;
          return (
            <button
              key={item.id}
              type="button"
              className={`rounded-2xl border px-3 py-3 text-left ${on ? "border-[#2b2118] bg-[#2b2118] text-white" : "border-[var(--line)] bg-white"}`}
              onClick={() => setMode(item.id)}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-extrabold">{item.title}</span>
                <span className={`text-xs font-bold ${on ? "text-[#f3d7c4]" : "text-[var(--muted)]"}`}>{item.short}</span>
              </div>
            </button>
          );
        })}
      </div>
      <p className="muted mt-3 text-sm">{current.description}</p>

      <div className="mt-5 grid gap-2">
        <button type="button" className="btn w-full" onClick={() => router.push(`/quiz?mode=${mode}`)}>
          Собрать меню под мой бюджет
        </button>
        <Link href="/quiz?demo=1" className="btn btn-secondary w-full">
          Пройти демо: 9 человек, 7 000 ₽
        </Link>
      </div>
    </section>
  );
}
