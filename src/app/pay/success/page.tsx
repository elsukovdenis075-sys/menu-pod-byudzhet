"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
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
    <main className="site">
      <section className="card mx-auto max-w-xl p-5">
        <h1 className="serif text-[32px] leading-tight">Доступ открыт</h1>
        <p className="mt-3">Чек уйдёт на {email || "указанный email"}.</p>
        <div className="mt-5 grid gap-2">
          <a href={botHref} className="btn w-full">Открыть Telegram</a>
          <Link href="/cabinet" className="btn btn-secondary w-full">Личный кабинет</Link>
        </div>
      </section>
    </main>
  );
}
