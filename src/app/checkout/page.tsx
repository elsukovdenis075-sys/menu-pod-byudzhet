"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plans } from "@/components/Plans";
import { config, type PlanId } from "@/config";
import { payClient } from "@/lib/client-store";
import { addMonths, formatDateRu, formatRub, isEmail } from "@/lib/format";

export default function CheckoutPage() {
  const router = useRouter();
  const [plan, setPlan] = useState<PlanId>("quarter");
  const [trial, setTrial] = useState(true);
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
      trial,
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
    <main className="site">
      <h1 className="serif text-[32px] leading-tight">Оформить подписку</h1>
      <p className="muted mt-2">Email для чека. Регистрация не нужна.</p>
      <div className="mt-5">
        <Plans value={plan} onChange={setPlan} />
      </div>
      <section className="card mt-5 max-w-xl p-5">
        <div className="text-sm font-bold">К оплате</div>
        <div className="money serif text-[36px]">{formatRub(trial ? config.trial.price : config.prices[plan])}</div>
        <label className="mt-3 flex gap-2 text-sm">
          <input type="checkbox" checked={trial} onChange={(e) => setTrial(e.target.checked)} />
          <span>
            Начать с пробных {config.trial.days} дней за {formatRub(config.trial.price)}. Потом {formatRub(config.prices[plan])} за {config.plans[plan].periodLabel}. Отмена в 1 клик.
          </span>
        </label>
        <label className="mt-3 block text-sm font-bold">Email</label>
        <input type="email" inputMode="email" autoComplete="email" className="field mt-1" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@mail.ru" />
        <label className="mt-3 flex gap-2 text-sm">
          <input type="checkbox" checked={offer} onChange={(e) => setOffer(e.target.checked)} />
          <span>
            Принимаю <Link href="/offer">оферту</Link> и <Link href="/subscription">правила подписки</Link>
          </span>
        </label>
        <label className="mt-2 flex gap-2 text-sm">
          <input type="checkbox" checked={privacy} onChange={(e) => setPrivacy(e.target.checked)} />
          <span>
            Согласен на обработку данных по <Link href="/privacy">политике</Link>
          </span>
        </label>
        <button type="button" className="btn btn-secondary mt-3 w-full" onClick={() => setRules(true)}>
          Правила подписки
        </button>
        <details className="mt-3 text-sm text-[var(--muted)]">
          <summary>Проверка оплаты</summary>
          <label className="mt-2 flex gap-2">
            <input type="checkbox" checked={failMode} onChange={(e) => setFailMode(e.target.checked)} />
            Тест: неуспешная оплата
          </label>
        </details>
        {error ? <p className="mt-2 text-sm font-bold text-[var(--danger)]">{error}</p> : null}
        <button type="button" className="btn mt-4 w-full" disabled={!canPay || busy} onClick={pay}>
          {busy ? "Оплата…" : `Оплатить ${formatRub(trial ? config.trial.price : config.prices[plan])}`}
        </button>
      </section>

      {rules ? (
        <div className="fixed inset-0 z-20 flex items-end justify-center bg-black/40 p-4 md:items-center">
          <div className="card w-full max-w-lg p-5">
            <h2 className="serif text-[26px]">Правила подписки</h2>
            <ul className="mt-3 grid gap-2 text-sm">
              <li>Период: {config.plans[plan].periodLabel}</li>
              <li>Сейчас: {formatRub(trial ? config.trial.price : config.prices[plan])}</li>
              <li>{trial ? `Через ${config.trial.days} дня — ${formatRub(config.prices[plan])} за ${config.plans[plan].periodLabel}` : "Дальше та же сумма за тот же период"}</li>
              <li>Отменить можно в 1 клик в кабинете</li>
              <li>Следующее списание: {formatDateRu(nextCharge)}</li>
              <li>Отключить можно в кабинете</li>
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
