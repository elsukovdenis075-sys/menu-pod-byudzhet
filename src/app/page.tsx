import { HomeHero } from "@/components/HomeHero";
import { HomeTariffs } from "@/components/HomeTariffs";

const HOW_IT_WORKS = [
  {
    title: "Без стресса «что приготовить»",
    text: "На каждый день уже есть понятный план.",
  },
  {
    title: "Список точно в бюджет",
    text: "Покупки собраны под указанную сумму.",
  },
  {
    title: "Обычные продукты",
    text: "Меню из того, что есть в повседневном магазине.",
  },
  {
    title: "Замена и запасы",
    text: "Блюдо меняется в 1 клик, домашние продукты вычитаются.",
  },
];

export default function HomePage() {
  return (
    <main className="site">
      <HomeHero />

      <section id="how-it-works" className="mt-14">
        <h2 className="serif text-[28px]">Как это работает</h2>
        <div className="how-grid mt-5">
          {HOW_IT_WORKS.map((item, index) => (
            <article key={item.title} className="card p-5">
              <div className="text-sm font-extrabold text-[var(--accent)]">{index + 1}</div>
              <h3 className="mt-2 text-lg font-extrabold">{item.title}</h3>
              <p className="muted mt-2 text-sm leading-6">{item.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="pricing" className="mt-14">
        <h2 className="serif text-[28px]">Тарифы</h2>
        <p className="muted mt-2">Окупается с первого похода в магазин</p>
        <div className="mt-5">
          <HomeTariffs />
        </div>
      </section>
    </main>
  );
}
