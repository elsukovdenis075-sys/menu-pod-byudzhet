import { HomeHero } from "@/components/HomeHero";
import { HomeTariffs } from "@/components/HomeTariffs";

const HOW_IT_WORKS = [
  { icon: "📅", title: "План на неделю" },
  { icon: "🧾", title: "Список в бюджет" },
  { icon: "🛒", title: "Обычные продукты" },
  { icon: "🔁", title: "Замена в 1 клик" },
];

export default function HomePage() {
  return (
    <main className="site site-app">
      <HomeHero />

      <section id="how-it-works" className="mt-8">
        <h2 className="section-title">Как это работает</h2>
        <div className="how-grid mt-4">
          {HOW_IT_WORKS.map((item) => (
            <article key={item.title} className="card how-tile">
              <span aria-hidden="true">{item.icon}</span>
              <h3>{item.title}</h3>
            </article>
          ))}
        </div>
      </section>

      <section id="pricing" className="mt-8">
        <h2 className="section-title">Тарифы</h2>
        <div className="mt-4">
          <HomeTariffs />
        </div>
      </section>
    </main>
  );
}
