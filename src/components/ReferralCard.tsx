"use client";

import { useState } from "react";
import { Toast } from "@/components/Toast";
import { config } from "@/config";
import { copyText } from "@/lib/clipboard";

export function ReferralCard() {
  const [toast, setToast] = useState("");

  async function copyInvite() {
    const ok = await copyText(config.telegram.referralUrl);
    setToast(ok ? "Ссылка-приглашение скопирована" : "Не получилось скопировать ссылку");
    window.setTimeout(() => setToast(""), 2400);
  }

  return (
    <section className="card referral-card">
      <p className="hero-kicker">Реферальная программа</p>
      <h2 className="serif text-[24px] leading-tight">Пригласите друга</h2>
      <p className="mt-2 text-sm leading-6">
        Пригласите друга — ему скидка 100 ₽ на первый месяц, вам +14 дней бесплатно (3 друга = 3 месяца, 5 друзей = 1 год).
      </p>
      <button type="button" className="btn btn-secondary mt-4 w-full" onClick={copyInvite}>
        Скопировать ссылку-приглашение
      </button>
      <Toast text={toast} />
    </section>
  );
}
