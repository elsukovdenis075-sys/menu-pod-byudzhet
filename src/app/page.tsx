import Link from "next/link";
import { BrandBar } from "@/components/BrandBar";
import { HomeCases } from "@/components/HomeCases";
import { HomeHero } from "@/components/HomeHero";
import { HomeTariffs } from "@/components/HomeTariffs";
import { config, monthlyPrice } from "@/config";
import { getLandingCaseCards } from "@/lib/cases";
import { formatRub } from "@/lib/format";

export default function HomePage() {
  const cases = getLandingCaseCards();
  const quarterMonth = monthlyPrice("quarter");

  return (
    <main className="phone">
      <BrandBar />
      <HomeHero />

      <section className="mt-5 grid gap-3">
        <div className="card p-4">
          <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[var(--accent)]">Боли</p>
          <h2 className="serif mt-2 text-[24px] leading-tight">Знакомо?</h2>
          <ul className="mt-3 grid gap-2 text-sm leading-5">
            {config.landing.pains.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="card p-4">
          <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[var(--leaf)]">Решение</p>
          <h2 className="serif mt-2 text-[24px] leading-tight">За 2 минуты — понятная неделя</h2>
          <ul className="mt-3 grid gap-2 text-sm leading-5">
            {config.landing.solutions.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="card p-4">
          <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[var(--gold)]">Выгода</p>
          <h2 className="serif mt-2 text-[24px] leading-tight">Подписка окупается с первого похода</h2>
          <p className="mt-3 text-sm leading-6">
            Месяц стоит <strong>{formatRub(config.prices.month)}</strong>, квартал —{" "}
            <strong>{formatRub(quarterMonth)} в месяц</strong> при оплате {formatRub(config.prices.quarter)}. На продуктах и
            отказе от лишних покупок обычно остаётся{" "}
            <strong>
              {formatRub(config.landing.savingsMonthMin)}–{formatRub(config.landing.savingsMonthMax)}
            </strong>{" "}
            в месяц.
          </p>
        </div>
      </section>

      <section className="mt-6">
        <h2 className="serif mb-2 text-[28px]">Живые примеры расчёта</h2>
        <p className="muted mb-3 text-sm">Цифры собраны тем же генератором, что считает ваше меню.</p>
        <HomeCases cases={cases} />
      </section>

      <section className="mt-6">
        <h2 className="serif mb-2 text-[28px]">Как это ощущается</h2>
        <p className="muted mb-3 text-sm">{config.reviewsNote}</p>
        <div className="grid gap-3">
          {config.reviews.map((item) => (
            <article key={item.author} className="card p-4">
              <p className="text-sm leading-6">«{item.text}»</p>
              <div className="mt-3 text-sm font-extrabold">{item.author}</div>
              <div className="muted text-xs">{item.role}</div>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-6">
        <h2 className="serif mb-3 text-[28px]">Три периода одной подписки</h2>
        <p className="muted mb-3 text-sm">
          Квартал выбран заранее: {formatRub(config.prices.quarter)} — меньше 1 000 ₽ за 3 месяца, это{" "}
          {formatRub(quarterMonth)} в месяц.
        </p>
        <HomeTariffs />
      </section>

      <div className="mt-6">
        <Link href="/quiz" className="btn w-full">
          Собрать меню под мой бюджет
        </Link>
      </div>
    </main>
  );
}
