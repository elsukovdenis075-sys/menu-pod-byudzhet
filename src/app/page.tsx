import { Suspense } from "react";
import { HomeHero } from "@/components/HomeHero";
import { HomeTariffs } from "@/components/HomeTariffs";

const HOW_IT_WORKS = [
  { icon: "🎯", title: "Режим и бюджет" },
  { icon: "🍽️", title: "Меню на 7 дней" },
  { icon: "🛒", title: "Список покупок" },
];

export default function HomePage() {
  return (
    <main className="site site-app">
      <HomeHero />

      <section id="how-it-works" className="mt-8">
        <h2 className="section-title">Как это работает</h2>
        <div className="how-grid how-grid-compact mt-4">
          {HOW_IT_WORKS.map((item) => (
            <article key={item.title} className="card how-tile how-tile-compact">
              <span aria-hidden="true">{item.icon}</span>
              <h3>{item.title}</h3>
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
