"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BrandBar } from "@/components/BrandBar";
import { Plans } from "@/components/Plans";
import { config, type PlanId } from "@/config";
import { payClient } from "@/lib/client-store";
import { addMonths, formatDateRu, formatRub, isEmail } from "@/lib/format";

export default function CheckoutPage() {
  const router = useRouter();
  const [plan, setPlan] = useState<PlanId>("quarter");
  const [email, setEmail] = useState("");
  const [offer, setOffer] = useState(false);
  const [privacy, setPrivacy] = useState(false);
  const [rules, setRules] = useState(false);
  const [failMode, setFailMode] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const nextCharge = useMemo(
    () => addMonths(new Date().toISOString(), config.plans[plan].months),
    [plan],
  );
  const canPay = isEmail(email) && offer && privacy;

  async function pay() {
    setBusy(true);
    setError("");
    const data = payClient({
      plan,
      email,
      offerAccepted: offer,
      privacyAccepted: privacy,
      outcome: failMode ? "fail" : "success",
    });
    setBusy(false);
    if (!data.ok) {
      router.push(`/pay/fail?message=${encodeURIComponent(data.message || data.error || "Оплата не прошла")}`);
      return;
    }
    router.push("/pay/success");
  }

  return (
    <main className="phone">
      <BrandBar />
      <h1 className="serif text-[32px] leading-tight">Оформить подписку</h1>
      <p className="muted mt-2">Регистрация и пароль не нужны. Достаточно email для чека.</p>
      <div className="mt-4">
        <Plans value={plan} onChange={setPlan} />
      </div>
      <section className="card mt-4 p-4">
        <div className="text-sm font-bold">К оплате сейчас</div>
        <div className="money serif text-[36px]">{formatRub(config.prices[plan])}</div>
        <label className="mt-3 block text-sm font-bold">Email для чека</label>
        <input type="email" inputMode="email" autoComplete="email" className="mt-1 w-full rounded-2xl border border-[var(--line)] px-3 py-3" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@mail.ru" />
        <label className="mt-3 flex gap-2 text-sm">
          <input type="checkbox" checked={offer} onChange={(e) => setOffer(e.target.checked)} />
          <span>
            Я ознакомлен с <Link href="/offer">офертой</Link> и <Link href="/subscription">правилами подписки</Link>
          </span>
        </label>
        <label className="mt-2 flex gap-2 text-sm">
          <input type="checkbox" checked={privacy} onChange={(e) => setPrivacy(e.target.checked)} />
          <span>
            Даю согласие на обработку персональных данных по <Link href="/privacy">политике</Link>
          </span>
        </label>
        <p className="muted mt-3 text-sm leading-5">
          Оплачивая подписку, вы принимаете{" "}
          <Link href="/offer">публичную оферту</Link>,{" "}
          <Link href="/privacy">политику обработки данных</Link> и{" "}
          <Link href="/subscription">правила подписки, продления и отмены</Link>.
        </p>
        <button type="button" className="btn btn-secondary mt-3 w-full" onClick={() => setRules(true)}>
          Правила подписки
        </button>
        <label className="mt-3 flex gap-2 text-sm text-[var(--muted)]">
          <input type="checkbox" checked={failMode} onChange={(e) => setFailMode(e.target.checked)} />
          Тест: сымитировать неуспешную оплату
        </label>
        {error ? <p className="mt-2 text-sm font-bold text-[var(--danger)]">{error}</p> : null}
        <button type="button" className="btn mt-4 w-full" disabled={!canPay || busy} onClick={pay}>
          {busy ? "Проводим оплату…" : `Оплатить ${formatRub(config.prices[plan])}`}
        </button>
      </section>

      {rules ? (
        <div className="fixed inset-0 z-20 flex items-end justify-center bg-black/40 p-4">
          <div className="card w-full max-w-[430px] p-5">
            <h2 className="serif text-[26px]">Правила подписки</h2>
            <ul className="mt-3 grid gap-2 text-sm">
              <li>Период: {config.plans[plan].periodLabel}</li>
              <li>Сейчас: {formatRub(config.prices[plan])}</li>
              <li>Дальше списывается та же сумма за тот же период</li>
              <li>Начало: сегодня</li>
              <li>Следующее списание: {formatDateRu(nextCharge)}</li>
              <li>Отключить можно в любой момент в кабинете или в вашем Telegram</li>
              <li>
                Получатель: {config.legal.legalName}, ИНН {config.legal.inn}, ОГРНИП {config.legal.ogrnip}
              </li>
              <li>
                Поддержка:{" "}
                <a href={config.legal.supportTelegramUrl} target="_blank" rel="noreferrer">
                  Telegram {config.legal.supportTelegram}
                </a>
                {config.legal.supportEmail ? ` · ${config.legal.supportEmail}` : ""}
              </li>
              <li>
                Полные условия: <Link href="/offer">оферта</Link>, <Link href="/privacy">политика</Link>,{" "}
                <Link href="/subscription">правила подписки</Link>
              </li>
            </ul>
            <button type="button" className="btn mt-4 w-full" onClick={() => setRules(false)}>
              Понятно
            </button>
          </div>
        </div>
      ) : null}
    </main>
  );
}
