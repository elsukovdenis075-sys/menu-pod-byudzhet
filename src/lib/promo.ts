import { getPromo, normalizePromoCode } from "@/config";

const PROMO_KEY = "menu-pod-byudzhet-promo";

export function readStoredPromo(): string {
  if (typeof window === "undefined") return "";
  try {
    return normalizePromoCode(window.localStorage.getItem(PROMO_KEY) || "");
  } catch {
    return "";
  }
}

export function saveStoredPromo(code: string) {
  if (typeof window === "undefined") return;
  const normalized = normalizePromoCode(code);
  if (!normalized) {
    window.localStorage.removeItem(PROMO_KEY);
    return;
  }
  window.localStorage.setItem(PROMO_KEY, normalized);
}

export function resolvePromo(queryCode?: string | null): string {
  const fromQuery = queryCode ? normalizePromoCode(queryCode) : "";
  if (fromQuery && getPromo(fromQuery)) {
    saveStoredPromo(fromQuery);
    return fromQuery;
  }
  const stored = readStoredPromo();
  return getPromo(stored) ? stored : "";
}

export function checkoutHref(promo?: string | null): string {
  const code = promo && getPromo(promo) ? normalizePromoCode(promo) : "";
  return code ? `/checkout/?promo=${encodeURIComponent(code)}` : "/checkout/";
}

export function botHref(promo?: string | null): string {
  const code = promo && getPromo(promo) ? normalizePromoCode(promo) : "";
  return code ? `/bot/?promo=${encodeURIComponent(code)}` : "/bot/";
}
