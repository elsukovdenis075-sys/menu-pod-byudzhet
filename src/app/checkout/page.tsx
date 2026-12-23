"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Plans } from "@/components/Plans";
import { PromoField } from "@/components/PromoField";
import { config, discountedPrice, getPromo, promoDiscountRub, type PlanId } from "@/config";
import { payClient } from "@/lib/client-store";
import { addMonths, formatDateRu, formatRub, isEmail } from "@/lib/format";
import { resolvePromo } from "@/lib/promo";

function CheckoutInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [plan, setPlan] = useState<PlanId>("quarter");
  const [promo, setPromo] = useState("");
  const [email, setEmail] = useState("");
  const [offer, setOffer] = useState(false);
  const [privacy, setPrivacy] = useState(false);
  const [rules, setRules] = useState(false);
  const [failMode, setFailMode] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- promo comes from URL or localStorage after mount
    setPromo(resolvePromo(searchParams.get("promo")));
  }, [searchParams]);

  const amount = discountedPrice(plan, promo);
  const applied = getPromo(promo);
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
      promo,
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
      <p className="muted mt-2">Email для чека · без регистрации</p>
      <div className="mt-5">
        <Plans value={plan} onChange={setPlan} promo={promo} />
      </div>
      <section className="card mt-5 max-w-xl p-5">
        <PromoField key={promo || "empty"} value={promo} onApply={setPromo} />
        <div className="mt-4 text-sm font-bold">К оплате</div>
        <div className="money serif text-[36px]">{formatRub(amount)}</div>
        {applied ? (
          <p className="promo-line mt-2">
            Промокод {applied.code}: скидка {applied.percent}% — {formatRub(promoDiscountRub(plan, promo))} (было {formatRub(config.prices[plan])})
          </p>
        ) : null}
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
          {busy ? "Оплата…" : amount === 0 ? "Открыть доступ" : `Оплатить ${formatRub(amount)}`}
        </button>
      </section>

      {rules ? (
        <div className="fixed inset-0 z-20 flex items-end justify-center bg-black/40 p-4 md:items-center">
          <div className="card w-full max-w-lg p-5">
            <h2 className="serif text-[26px]">Правила подписки</h2>
            <ul className="mt-3 grid gap-2 text-sm">
              <li>Период: {config.plans[plan].periodLabel}</li>
              <li>Сейчас: {formatRub(amount)}</li>
              <li>Дальше та же сумма за тот же период, если подписку не отменить</li>
              <li>Отменить можно в 1 клик в кабинете</li>
              <li>Следующее списание: {formatDateRu(nextCharge)}</li>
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

export default function CheckoutPage() {
  return (
    <Suspense fallback={<main className="site">Открываем оплату…</main>}>
      <CheckoutInner />
    </Suspense>
  );
}
