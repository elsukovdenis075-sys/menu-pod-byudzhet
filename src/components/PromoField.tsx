"use client";

import { useState } from "react";
import { getPromo, normalizePromoCode } from "@/config";
import { saveStoredPromo } from "@/lib/promo";

export function PromoField({
  value,
  onApply,
}: {
  value: string;
  onApply: (code: string) => void;
}) {
  const [draft, setDraft] = useState(value);
  const [error, setError] = useState("");
  const applied = getPromo(value);

  function apply() {
    const code = normalizePromoCode(draft);
    if (!code) {
      saveStoredPromo("");
      onApply("");
      setError("");
      return;
    }
    const promo = getPromo(code);
    if (!promo) {
      setError("Такого промокода нет. Проверьте написание.");
      return;
    }
    saveStoredPromo(promo.code);
    onApply(promo.code);
    setDraft(promo.code);
    setError("");
  }

  return (
    <div className="promo-field">
      <label className="text-sm font-extrabold" htmlFor="promo-code">
        Есть промокод?
      </label>
      <div className="promo-row">
        <input
          id="promo-code"
          className="field"
          value={draft}
          autoCapitalize="characters"
          autoComplete="off"
          placeholder="Например, RATIO10"
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              apply();
            }
          }}
        />
        <button type="button" className="btn btn-secondary" onClick={apply}>
          Применить
        </button>
      </div>
      {applied ? (
        <p className="promo-badge">
          Промокод {applied.code} применён · {applied.label}
        </p>
      ) : null}
      {error ? <p className="mt-2 text-sm font-bold text-[var(--danger)]">{error}</p> : null}
    </div>
  );
}
