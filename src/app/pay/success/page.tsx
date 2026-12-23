"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MessengerNextStep } from "@/components/MessengerNextStep";
import { ReferralCard } from "@/components/ReferralCard";
import { getSessionPayload } from "@/lib/client-store";

export default function SuccessPage() {
  const [email, setEmail] = useState("");

  useEffect(() => {
    const data = getSessionPayload();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial local session read
    setEmail(data.session?.email || "");
  }, []);

  return (
    <main className="site">
      <section className="card mx-auto max-w-xl p-5">
        <h1 className="serif text-[32px] leading-tight">Доступ открыт</h1>
        <p className="mt-3">Чек уйдёт на {email || "указанный email"}.</p>
        <div className="mt-5 grid gap-2">
          <Link href="/result/" className="btn w-full">Открыть меню и список покупок</Link>
          <Link href="/cabinet/" className="btn btn-secondary w-full">Личный кабинет</Link>
        </div>
      </section>
      <div className="mx-auto mt-4 grid max-w-xl gap-4">
        <MessengerNextStep />
        <ReferralCard />
      </div>
    </main>
  );
}
