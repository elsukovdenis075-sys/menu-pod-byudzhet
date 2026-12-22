import { formatPercent, formatRub } from "@/lib/format";
import type { GeneratedMenu } from "@/lib/types";

export function savingsSnapshot(menu: GeneratedMenu) {
  const cart = menu.total;
  const budgetSave = Math.max(0, menu.budget - cart);
  const pantrySave = Math.max(0, menu.pantrySavings);
  const totalSaved = budgetSave + pantrySave;
  const percent = menu.budget > 0 ? (totalSaved / menu.budget) * 100 : 0;
  return { cart, budgetSave, pantrySave, totalSaved, percent };
}

export function SavingsBanner({ menu }: { menu: GeneratedMenu }) {
  const { cart, pantrySave, totalSaved, percent } = savingsSnapshot(menu);
  const over = menu.overBudget;

  return (
    <section className={`savings-banner ${over ? "is-over" : ""}`}>
      <p className="savings-banner-kicker">{over ? "Корзина выше бюджета" : "Экономия этой недели"}</p>
      <p className="savings-banner-line money">
        Корзина {formatRub(cart)} из {formatRub(menu.budget)}
        {over ? (
          <> · Перерасход {formatRub(menu.overAmount)}</>
        ) : (
          <>
            {" "}
            · <span className="savings-badge">Экономия {formatRub(totalSaved)} · {formatPercent(percent)}</span>
          </>
        )}
      </p>
      {pantrySave > 0 ? (
        <p className="savings-banner-pantry">
          Уже есть дома: −{formatRub(pantrySave)} · вместе с остатком бюджета сохранили {formatRub(totalSaved)}
        </p>
      ) : (
        <p className="savings-banner-pantry">Отметьте продукты дома — сумма экономии вырастет сразу.</p>
      )}
    </section>
  );
}
