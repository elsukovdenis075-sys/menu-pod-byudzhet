"use client";

import { useEffect, useState } from "react";
import { DishPhoto } from "@/components/DishPhoto";
import { MacrosBar } from "@/components/MacrosBar";
import { MEAL_TITLES, type MenuDish } from "@/lib/types";

export function RecipeModal({
  dish,
  dayName,
  onClose,
}: {
  dish: MenuDish;
  dayName: string;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<"ingredients" | "cook">("ingredients");
  const [done, setDone] = useState<number[]>([]);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  function toggleStep(index: number) {
    setDone((prev) => (prev.includes(index) ? prev.filter((item) => item !== index) : [...prev, index]));
  }

  return (
    <div className="recipe-modal-backdrop" onClick={onClose} role="presentation">
      <div
        className="recipe-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="recipe-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <DishPhoto name={dish.name} groups={dish.baseGroups} className="recipe-hero" />
        <button type="button" className="recipe-close" onClick={onClose} aria-label="Закрыть рецепт">
          ✕
        </button>
        <div className="recipe-modal-body">
          <p className="recipe-kicker">
            {dayName} · {MEAL_TITLES[dish.meal]}
          </p>
          <h2 id="recipe-modal-title" className="serif text-[28px] leading-tight">
            {dish.name}
          </h2>
          <div className="recipe-meta">
            <span>{dish.minutes} мин</span>
            <span>{dish.kcal} ккал</span>
            <span>{dish.portionsLabel}</span>
          </div>
          <MacrosBar kcal={dish.kcal} protein={dish.protein} fat={dish.fat} carbs={dish.carbs} />
          <div className="recipe-tabs" role="tablist">
            <button type="button" className={tab === "ingredients" ? "on" : ""} onClick={() => setTab("ingredients")}>
              Ингредиенты
            </button>
            <button type="button" className={tab === "cook" ? "on" : ""} onClick={() => setTab("cook")}>
              Приготовление
            </button>
          </div>
          {tab === "ingredients" ? (
            <ul className="recipe-ingredients">
              {dish.ingredients.map((item) => (
                <li key={item.productId}>
                  <span>{item.name}</span>
                  <strong>{item.displayQty}</strong>
                </li>
              ))}
            </ul>
          ) : (
            <ol className="recipe-cook-steps">
              {dish.steps.map((step, index) => {
                const checked = done.includes(index);
                return (
                  <li key={step}>
                    <button type="button" className={checked ? "on" : ""} onClick={() => toggleStep(index)}>
                      <span className="recipe-step-num">{checked ? "✓" : index + 1}</span>
                      <span className={checked ? "is-done" : ""}>{step}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      </div>
    </div>
  );
}
