"use client";

import { Suspense, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { BrandBar } from "@/components/BrandBar";
import { config } from "@/config";
import { saveClientQuiz } from "@/lib/client-store";
import { DEMO_QUIZ } from "@/lib/demo";
import { isMenuMode, MENU_MODES, quizForMode } from "@/lib/modes";
import { emptyQuiz } from "@/lib/quiz";
import {
  ALLERGEN_TITLES,
  DAY_NAMES,
  EQUIPMENT_TITLES,
  EXCLUSION_CHIPS,
  MEAL_TITLES,
  PANTRY_CHIPS,
  RU_CITIES,
  type AllergenId,
  type EquipmentId,
  type MealId,
  type MenuModeId,
  type QuizAnswers,
} from "@/lib/types";

const STEPS = [
  "Режим",
  "Состав",
  "Приёмы пищи",
  "Дни готовки",
  "Техника",
  "Кухня",
  "Калории",
  "Аллергии",
  "Не едим",
  "Дома есть",
  "О вас",
  "Магазин",
  "Бюджет",
];

function toggle<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

function initialQuiz(params: URLSearchParams): QuizAnswers {
  if (params.get("demo") === "1") return DEMO_QUIZ;
  const mode = params.get("mode");
  if (isMenuMode(mode)) return quizForMode(mode);
  return emptyQuiz();
}

export default function QuizPage() {
  return (
    <Suspense fallback={<main className="phone"><p>Открываем анкету…</p></main>}>
      <QuizInner />
    </Suspense>
  );
}

function QuizInner() {
  const router = useRouter();
  const params = useSearchParams();
  const [step, setStep] = useState(0);
  const [quiz, setQuiz] = useState<QuizAnswers>(initialQuiz(params));
  const [error, setError] = useState("");

  const progress = useMemo(() => ((step + 1) / STEPS.length) * 100, [step]);

  function update(patch: Partial<QuizAnswers>) {
    setQuiz((prev) => ({ ...prev, ...patch }));
  }

  function chooseMode(mode: MenuModeId) {
    setQuiz((prev) => ({
      ...quizForMode(mode),
      city: prev.city,
      birthday: prev.birthday,
      pantry: prev.pantry,
      pantryCustom: prev.pantryCustom,
      exclusions: prev.exclusions,
      store: prev.store,
    }));
  }

  function canNext(): string | null {
    if (step === 1 && quiz.adults < 1) return "Укажите хотя бы одного взрослого.";
    if (step === 2 && !Object.values(quiz.meals).some((meal) => meal.cook)) return "Выберите, что готовите.";
    if (step === 4 && quiz.equipment.length === 0) return "Отметьте технику.";
    if (step === 6 && quiz.countCalories) {
      const p = quiz.calorieProfile;
      if (!p?.age || !p.height || !p.weight) return "Заполните пол, возраст, рост и вес.";
    }
    if (step === 12 && !(quiz.budget > 0)) return "Укажите бюджет на неделю.";
    return null;
  }

  async function next() {
    const problem = canNext();
    if (problem) {
      setError(problem);
      return;
    }
    setError("");
    if (step < STEPS.length - 1) {
      setStep(step + 1);
      return;
    }
    const saved = saveClientQuiz(quiz);
    if (!saved.ok) {
      setError(saved.error || "Не получилось сохранить анкету.");
      return;
    }
    router.push("/building");
  }

  const peopleTitle =
    quiz.mode === "family"
      ? "Кто будет есть эту неделю?"
      : quiz.mode === "student"
        ? "На сколько человек готовим?"
        : "Кто будет есть эту неделю?";

  return (
    <main className="phone">
      <BrandBar />
      <div className="mb-3 flex items-center justify-between text-sm font-bold">
        <span>
          Шаг {step + 1} из {STEPS.length}
        </span>
        <span className="muted">{STEPS[step]}</span>
      </div>
      <div className="progress mb-5">
        <span style={{ width: `${progress}%` }} />
      </div>

      <section className="card step-enter p-5" key={step}>
        {step === 0 && (
          <>
            <h1 className="serif text-[30px] leading-tight">Какой режим меню вам ближе?</h1>
            <p className="muted mt-2">От режима зависят блюда, порции, техника и стартовый бюджет. Потом всё можно поправить.</p>
            <div className="mt-4 grid gap-2">
              {MENU_MODES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`rounded-2xl border px-3 py-3 text-left ${quiz.mode === item.id ? "border-[#2b2118] bg-[#2b2118] text-white" : "border-[var(--line)] bg-white"}`}
                  onClick={() => chooseMode(item.id)}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-extrabold">{item.title}</span>
                    <span className={`text-xs font-bold ${quiz.mode === item.id ? "text-[#f3d7c4]" : "text-[var(--muted)]"}`}>{item.short}</span>
                  </div>
                  <div className={`mt-1 text-sm ${quiz.mode === item.id ? "text-[#f6efe6]" : "text-[var(--muted)]"}`}>{item.description}</div>
                </button>
              ))}
            </div>
          </>
        )}

        {step === 1 && (
          <>
            <h1 className="serif text-[30px] leading-tight">{peopleTitle}</h1>
            <p className="muted mt-2">
              {quiz.mode === "family"
                ? "Детская порция считается примерно как 0,6 взрослой."
                : quiz.mode === "senior"
                  ? "Порции спокойные, без лишнего объёма."
                  : quiz.mode === "athlete"
                    ? "Порция чуть больше — с запасом белка."
                    : "Можно оставить одного человека или добавить тех, кто ест вместе."}
            </p>
            <Counter label="Взрослые" value={quiz.adults} min={1} onChange={(adults) => update({ adults })} />
            {quiz.mode === "family" || quiz.children > 0 ? (
              <Counter label="Дети" value={quiz.children} min={0} onChange={(children) => update({ children })} />
            ) : (
              <button type="button" className="chip mt-3" onClick={() => update({ children: 1 })}>
                Добавить детей
              </button>
            )}
            <p className="mt-4 text-lg font-extrabold">Всего {quiz.adults + quiz.children} человек</p>
          </>
        )}

        {step === 2 && (
          <>
            <h1 className="serif text-[30px] leading-tight">Что готовим и едим вместе?</h1>
            {(["breakfast", "lunch", "dinner"] as MealId[]).map((meal) => (
              <div key={meal} className="mt-4 rounded-2xl border border-[var(--line)] p-3">
                <div className="font-extrabold">{MEAL_TITLES[meal]}</div>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button type="button" className={`chip ${quiz.meals[meal].cook ? "on" : ""}`} onClick={() => update({ meals: { ...quiz.meals, [meal]: { ...quiz.meals[meal], cook: true } } })}>
                    Готовим
                  </button>
                  <button type="button" className={`chip ${!quiz.meals[meal].cook ? "on" : ""}`} onClick={() => update({ meals: { ...quiz.meals, [meal]: { ...quiz.meals[meal], cook: false } } })}>
                    Не готовим
                  </button>
                </div>
                {quiz.meals[meal].cook ? (
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button type="button" className={`chip ${quiz.meals[meal].together ? "on" : ""}`} onClick={() => update({ meals: { ...quiz.meals, [meal]: { ...quiz.meals[meal], together: true } } })}>
                      Едим вместе
                    </button>
                    <button type="button" className={`chip ${!quiz.meals[meal].together ? "on" : ""}`} onClick={() => update({ meals: { ...quiz.meals, [meal]: { ...quiz.meals[meal], together: false } } })}>
                      Кто где
                    </button>
                  </div>
                ) : null}
              </div>
            ))}
          </>
        )}

        {step === 3 && (
          <>
            <h1 className="serif text-[30px] leading-tight">Сколько дней готовим?</h1>
            <div className="mt-4 flex flex-wrap gap-2">
              {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                <button key={n} type="button" className={`chip ${quiz.cookDaysCount === n ? "on" : ""}`} onClick={() => update({ cookDaysCount: n, skipDays: n === 7 ? [] : quiz.skipDays })}>
                  {n}
                </button>
              ))}
            </div>
            {quiz.cookDaysCount < 7 ? (
              <div className="mt-4">
                <p className="font-bold">Какие дни без готовки?</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {DAY_NAMES.map((name, index) => (
                    <button key={name} type="button" className={`chip ${quiz.skipDays.includes(index) ? "on" : ""}`} onClick={() => update({ skipDays: toggle(quiz.skipDays, index) })}>
                      {name}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
          </>
        )}

        {step === 4 && (
          <>
            <h1 className="serif text-[30px] leading-tight">Какая техника есть дома?</h1>
            <div className="mt-4 flex flex-wrap gap-2">
              {(Object.keys(EQUIPMENT_TITLES) as EquipmentId[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  className={`chip ${quiz.equipment.includes(id) ? "on" : ""}`}
                  onClick={() =>
                    update({
                      equipment: id === "none" ? ["none"] : toggle(quiz.equipment.filter((item) => item !== "none"), id),
                    })
                  }
                >
                  {EQUIPMENT_TITLES[id]}
                </button>
              ))}
            </div>
          </>
        )}

        {step === 5 && (
          <>
            <h1 className="serif text-[30px] leading-tight">Какую кухню хотите?</h1>
            <div className="mt-4 grid gap-2">
              <button type="button" className={`chip ${quiz.kitchen === "home" ? "on" : ""}`} onClick={() => update({ kitchen: "home" })}>
                Только домашняя
              </button>
              <button type="button" className={`chip ${quiz.kitchen === "home_convenience" ? "on" : ""}`} onClick={() => update({ kitchen: "home_convenience" })}>
                Домашняя + можно полуфабрикаты
              </button>
            </div>
            <p className="mt-5 font-bold">Насколько сложные блюда?</p>
            <div className="mt-2 grid gap-2">
              <button type="button" className={`chip ${quiz.difficulty === "easy" ? "on" : ""}`} onClick={() => update({ difficulty: "easy" })}>
                Быстро и просто
              </button>
              <button type="button" className={`chip ${quiz.difficulty === "medium" ? "on" : ""}`} onClick={() => update({ difficulty: "medium" })}>
                Можно чуть сложнее
              </button>
              <button type="button" className={`chip ${quiz.difficulty === "any" ? "on" : ""}`} onClick={() => update({ difficulty: "any" })}>
                Любая сложность
              </button>
            </div>
          </>
        )}

        {step === 6 && (
          <>
            <h1 className="serif text-[30px] leading-tight">Считать калории и КБЖУ?</h1>
            {quiz.mode === "athlete" ? (
              <p className="muted mt-2">Для спортивного режима КБЖУ показываем всегда. Профиль можно уточнить.</p>
            ) : null}
            <div className="mt-4 flex gap-2">
              <button type="button" className={`chip ${quiz.countCalories ? "on" : ""}`} onClick={() => update({ countCalories: true, calorieProfile: quiz.calorieProfile ?? { sex: "female", age: 35, height: 165, weight: 65, activity: "medium", goal: "keep" } })}>
                Да
              </button>
              <button type="button" className={`chip ${!quiz.countCalories ? "on" : ""}`} onClick={() => update({ countCalories: quiz.mode === "athlete" })}>
                Нет
              </button>
            </div>
            {quiz.countCalories && quiz.calorieProfile ? (
              <div className="mt-4 grid gap-3">
                <div className="flex gap-2">
                  <button type="button" className={`chip ${quiz.calorieProfile.sex === "female" ? "on" : ""}`} onClick={() => update({ calorieProfile: { ...quiz.calorieProfile!, sex: "female" } })}>Женщина</button>
                  <button type="button" className={`chip ${quiz.calorieProfile.sex === "male" ? "on" : ""}`} onClick={() => update({ calorieProfile: { ...quiz.calorieProfile!, sex: "male" } })}>Мужчина</button>
                </div>
                <NumberField label="Возраст" value={quiz.calorieProfile.age} onChange={(age) => update({ calorieProfile: { ...quiz.calorieProfile!, age } })} />
                <NumberField label="Рост, см" value={quiz.calorieProfile.height} onChange={(height) => update({ calorieProfile: { ...quiz.calorieProfile!, height } })} />
                <NumberField label="Вес, кг" value={quiz.calorieProfile.weight} onChange={(weight) => update({ calorieProfile: { ...quiz.calorieProfile!, weight } })} />
                <div className="flex flex-wrap gap-2">
                  {(["low", "medium", "high"] as const).map((activity) => (
                    <button key={activity} type="button" className={`chip ${quiz.calorieProfile?.activity === activity ? "on" : ""}`} onClick={() => update({ calorieProfile: { ...quiz.calorieProfile!, activity } })}>
                      {activity === "low" ? "Мало движения" : activity === "medium" ? "Средняя активность" : "Высокая активность"}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2">
                  {(["lose", "keep", "gain"] as const).map((goal) => (
                    <button key={goal} type="button" className={`chip ${quiz.calorieProfile?.goal === goal ? "on" : ""}`} onClick={() => update({ calorieProfile: { ...quiz.calorieProfile!, goal } })}>
                      {goal === "lose" ? "Похудение" : goal === "keep" ? "Поддержание" : "Набор"}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
          </>
        )}

        {step === 7 && (
          <>
            <h1 className="serif text-[30px] leading-tight">Есть аллергии?</h1>
            <div className="mt-4 flex gap-2">
              <button type="button" className={`chip ${quiz.hasAllergies ? "on" : ""}`} onClick={() => update({ hasAllergies: true })}>Есть</button>
              <button type="button" className={`chip ${!quiz.hasAllergies ? "on" : ""}`} onClick={() => update({ hasAllergies: false, allergies: [] })}>Нет</button>
            </div>
            {quiz.hasAllergies ? (
              <>
                <div className="mt-4 flex flex-wrap gap-2">
                  {(Object.keys(ALLERGEN_TITLES) as AllergenId[]).map((id) => (
                    <button key={id} type="button" className={`chip ${quiz.allergies.includes(id) ? "on" : ""}`} onClick={() => update({ allergies: toggle(quiz.allergies, id) })}>
                      {ALLERGEN_TITLES[id]}
                    </button>
                  ))}
                </div>
                <input className="mt-3 w-full rounded-2xl border border-[var(--line)] px-3 py-3" placeholder="Своё, если нужно" value={quiz.allergyCustom} onChange={(e) => update({ allergyCustom: e.target.value })} />
              </>
            ) : null}
          </>
        )}

        {step === 8 && (
          <>
            <h1 className="serif text-[30px] leading-tight">Что не едим, даже без аллергии?</h1>
            <div className="mt-4 flex flex-wrap gap-2">
              {EXCLUSION_CHIPS.map((item) => (
                <button key={item} type="button" className={`chip ${quiz.exclusions.includes(item) ? "on" : ""}`} onClick={() => update({ exclusions: toggle(quiz.exclusions, item) })}>
                  {item}
                </button>
              ))}
            </div>
            <input
              className="mt-3 w-full rounded-2xl border border-[var(--line)] px-3 py-3"
              placeholder="Своё: например, солёные огурцы"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  const value = e.currentTarget.value.trim();
                  if (value) update({ exclusions: [...quiz.exclusions, value] });
                  e.currentTarget.value = "";
                }
              }}
            />
          </>
        )}

        {step === 9 && (
          <>
            <h1 className="serif text-[30px] leading-tight">Что уже есть дома?</h1>
            <p className="muted mt-2">Эти продукты сначала пойдут в меню и не попадут в покупки, если запаса хватает.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {PANTRY_CHIPS.map((item) => (
                <button key={item.id} type="button" className={`chip ${quiz.pantry.includes(item.id) ? "on" : ""}`} onClick={() => update({ pantry: toggle(quiz.pantry, item.id) })}>
                  {item.label}
                </button>
              ))}
            </div>
            <input
              className="mt-3 w-full rounded-2xl border border-[var(--line)] px-3 py-3"
              placeholder="Добавить своё"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  const value = e.currentTarget.value.trim();
                  if (value) update({ pantryCustom: [...quiz.pantryCustom, value] });
                  e.currentTarget.value = "";
                }
              }}
            />
          </>
        )}

        {step === 10 && (
          <>
            <h1 className="serif text-[30px] leading-tight">Расскажите немного о себе</h1>
            <p className="muted mt-2">Это поможет лучше подобрать меню и не предлагать лишнее. Доход не спрашиваем.</p>
            <label className="mt-4 block text-sm font-bold">Город, если хотите</label>
            <input list="cities" className="mt-1 w-full rounded-2xl border border-[var(--line)] px-3 py-3" value={quiz.city} onChange={(e) => update({ city: e.target.value })} placeholder="Москва" />
            <datalist id="cities">
              {RU_CITIES.map((city) => (
                <option key={city} value={city} />
              ))}
            </datalist>
            <label className="mt-3 block text-sm font-bold">День рождения, по желанию</label>
            <input type="date" className="mt-1 w-full rounded-2xl border border-[var(--line)] px-3 py-3" value={quiz.birthday} onChange={(e) => update({ birthday: e.target.value })} />
            <label className="mt-3 block text-sm font-bold">Пара слов о себе или о тех, для кого готовите</label>
            <textarea className="mt-1 min-h-24 w-full rounded-2xl border border-[var(--line)] px-3 py-3" value={quiz.familyStory} onChange={(e) => update({ familyStory: e.target.value })} placeholder="Хотим есть проще, сытнее и не вылезать за бюджет недели" />
            <label className="mt-3 block text-sm font-bold">Как относитесь к здоровому питанию</label>
            <div className="mt-2 flex flex-wrap gap-2">
              {["спокойно", "стараемся есть проще", "следим внимательно"].map((item) => (
                <button key={item} type="button" className={`chip ${quiz.healthyAttitude === item ? "on" : ""}`} onClick={() => update({ healthyAttitude: item })}>
                  {item}
                </button>
              ))}
            </div>
            <input className="mt-2 w-full rounded-2xl border border-[var(--line)] px-3 py-3" placeholder="Можно дописать" value={quiz.healthyNote} onChange={(e) => update({ healthyNote: e.target.value })} />
            <p className="mt-3 text-sm font-bold">Спортзал или спорт</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {([
                ["yes", "Да"],
                ["sometimes", "Иногда"],
                ["no", "Нет"],
              ] as const).map(([id, label]) => (
                <button key={id} type="button" className={`chip ${quiz.gym === id ? "on" : ""}`} onClick={() => update({ gym: id })}>
                  {label}
                </button>
              ))}
            </div>
            <p className="mt-3 text-sm font-bold">Задача по весу или самочувствию</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {["нет", "хочу сбросить", "хочу набрать", "хочу больше энергии"].map((item) => (
                <button key={item} type="button" className={`chip ${quiz.weightGoal === item ? "on" : ""}`} onClick={() => update({ weightGoal: item })}>
                  {item}
                </button>
              ))}
            </div>
          </>
        )}

        {step === 11 && (
          <>
            <h1 className="serif text-[30px] leading-tight">В каком магазине обычно покупаете?</h1>
            <p className="muted mt-2">От сети зависит ориентир цен. Потом его можно переключить прямо на результате.</p>
            <div className="mt-4 grid gap-2">
              {config.stores.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`rounded-2xl border px-3 py-3 text-left ${quiz.store === item.id ? "border-[#2b2118] bg-[#2b2118] text-white" : "border-[var(--line)] bg-white"}`}
                  onClick={() => update({ store: item.id })}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-extrabold">{item.title}</span>
                    <span className={`text-xs font-bold ${quiz.store === item.id ? "text-[#f3d7c4]" : "text-[var(--muted)]"}`}>
                      {item.factor === 1 ? "средние цены" : item.factor < 1 ? "ниже рынка" : "выше рынка"}
                    </span>
                  </div>
                  <div className={`mt-1 text-sm ${quiz.store === item.id ? "text-[#f6efe6]" : "text-[var(--muted)]"}`}>{item.description}</div>
                </button>
              ))}
            </div>
          </>
        )}

        {step === 12 && (
          <>
            <h1 className="serif text-[30px] leading-tight">Какой бюджет на неделю?</h1>
            <p className="muted mt-2">
              {quiz.mode === "student"
                ? "Для одного человека часто хватает около 2 500 ₽."
                : quiz.mode === "economy"
                  ? "Можно поставить ту сумму, которая есть сейчас."
                  : "Например, 7 000 ₽ на большую семью."}
            </p>
            <input
              inputMode="numeric"
              className="money mt-4 w-full rounded-2xl border border-[var(--line)] px-3 py-4 text-[28px]"
              value={quiz.budget || ""}
              onChange={(e) => update({ budget: Number(e.target.value.replace(/\s/g, "")) || 0 })}
              placeholder={String(quiz.budget || 7000)}
            />
          </>
        )}

        {error ? <p className="mt-4 text-sm font-bold text-[var(--danger)]">{error}</p> : null}
      </section>

      <div className="mt-4 grid gap-2">
        <button type="button" className="btn w-full" onClick={next}>
          {step === STEPS.length - 1 ? "Собрать меню" : "Дальше"}
        </button>
        {step > 0 ? (
          <button type="button" className="btn btn-secondary w-full" onClick={() => setStep(step - 1)}>
            Назад
          </button>
        ) : null}
      </div>
    </main>
  );
}

function Counter({ label, value, min, onChange }: { label: string; value: number; min: number; onChange: (n: number) => void }) {
  return (
    <div className="mt-4 flex items-center justify-between rounded-2xl border border-[var(--line)] px-3 py-3">
      <span className="font-bold">{label}</span>
      <div className="flex items-center gap-3">
        <button type="button" className="chip" onClick={() => onChange(Math.max(min, value - 1))}>−</button>
        <span className="w-6 text-center text-xl font-extrabold">{value}</span>
        <button type="button" className="chip" onClick={() => onChange(Math.min(12, value + 1))}>+</button>
      </div>
    </div>
  );
}

function NumberField({ label, value, onChange }: { label: string; value: number; onChange: (n: number) => void }) {
  return (
    <label className="block text-sm font-bold">
      {label}
      <input className="mt-1 w-full rounded-2xl border border-[var(--line)] px-3 py-3" inputMode="numeric" value={value} onChange={(e) => onChange(Number(e.target.value) || 0)} />
    </label>
  );
}
