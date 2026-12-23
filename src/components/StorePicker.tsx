"use client";

import { useState } from "react";
import { extraStores, quickStores, type StoreId } from "@/config";
import { StoreBadge } from "@/components/StoreBadge";

export function StorePicker({
  value,
  onChange,
  disabled,
  compact,
}: {
  value: StoreId;
  onChange: (store: StoreId) => void;
  disabled?: boolean;
  compact?: boolean;
}) {
  const extras = extraStores();
  const extraSelected = extras.some((store) => store.id === value);
  const [open, setOpen] = useState(false);

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {quickStores().map((item) => (
          <button
            key={item.id}
            type="button"
            className={`chip store-chip ${value === item.id ? "on" : ""}`}
            disabled={disabled}
            onClick={() => onChange(item.id)}
          >
            <StoreBadge storeId={item.id} size={compact ? 22 : 26} />
            {item.title}
          </button>
        ))}
        {extraSelected ? (
          <button type="button" className="chip store-chip on" disabled={disabled} onClick={() => setOpen(true)}>
            <StoreBadge storeId={value} size={compact ? 22 : 26} />
            {extras.find((store) => store.id === value)?.title}
          </button>
        ) : null}
        <button type="button" className="chip" disabled={disabled} onClick={() => setOpen((prev) => !prev)}>
          {open ? "Скрыть" : "Ещё магазины"}
        </button>
      </div>
      {open ? (
        <label className={`mt-2 block ${compact ? "text-sm" : ""}`}>
          <span className="sr-only">Другие магазины</span>
          <select
            className="field"
            disabled={disabled}
            value={extraSelected ? value : ""}
            onChange={(event) => {
              const next = event.target.value as StoreId;
              if (next) onChange(next);
            }}
          >
            <option value="">Ещё магазины</option>
            {extras.map((store) => (
              <option key={store.id} value={store.id}>
                {store.title}
              </option>
            ))}
          </select>
        </label>
      ) : null}
    </div>
  );
}
