"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BrandBar } from "@/components/BrandBar";
import { getSessionPayload } from "@/lib/client-store";
import { withBasePath } from "@/lib/paths";

export default function SuccessPage() {
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");

  useEffect(() => {
    const data = getSessionPayload();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial local session read
    setEmail(data.session?.email || "");
    setToken(data.session?.botToken || "");
  }, []);

  const botHref = withBasePath(`/bot/?start=${token}`);

  return (
    <main className="phone">
      <BrandBar />
      <section className="card p-5">
        <p className="text-sm font-extrabold text-[var(--leaf)]">Оплата прошла</p>
        <h1 className="serif mt-2 text-[32px] leading-tight">Доступ открыт</h1>
        <p className="mt-3">Чек уйдёт на {email || "указанный email"}. Это тестовый контур, письмо имитируется.</p>
        <p className="muted mt-2 text-sm">Подписка на канал не нужна. Меню уже можно открыть в кабинете и в вашем Telegram.</p>
        <div className="mt-5 grid gap-2">
          <a href={botHref} className="btn w-full">Открыть в личном чате Telegram</a>
          <Link href="/cabinet" className="btn btn-secondary w-full">Открыть кабинет</Link>
        </div>
      </section>
    </main>
  );
}
