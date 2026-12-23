import { Suspense } from "react";
import { HomeHero } from "@/components/HomeHero";
import { HomeTariffs } from "@/components/HomeTariffs";

const HOW_IT_WORKS = [
  {
    step: "1",
    title: "Выбираете режим, бюджет и магазин",
    text: "Отмечаете, для кого готовите, сколько готовы потратить и где покупаете продукты.",
  },
  {
    step: "2",
    title: "Получаете меню на неделю с рецептами и КБЖУ",
    text: "На каждый день — понятные блюда, короткие рецепты и калории с белками, жирами и углеводами.",
  },
  {
    step: "3",
    title: "Покупаете по готовому списку и экономите до 3 000 ₽/мес",
    text: "Список разложен по отделам магазина: берёте только нужное и не переплачиваете.",
  },
];

export default function HomePage() {
  return (
    <main className="site site-app">
      <HomeHero />

      <section id="how-it-works" className="mt-8">
        <h2 className="section-title">Как это работает</h2>
        <div className="how-grid mt-4">
          {HOW_IT_WORKS.map((item) => (
            <article key={item.step} className="card how-tile">
              <span className="how-step" aria-hidden="true">
                {item.step}
              </span>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="pricing" className="mt-8">
        <h2 className="section-title">Тарифы</h2>
        <div className="mt-4">
          <Suspense fallback={<p className="muted">Загружаем тарифы…</p>}>
            <HomeTariffs />
          </Suspense>
        </div>
      </section>
    </main>
  );
}
