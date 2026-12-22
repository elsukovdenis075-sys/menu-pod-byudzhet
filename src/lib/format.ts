export function formatRub(value: number): string {
  const rounded = Math.round(value);
  const sign = rounded < 0 ? "−" : "";
  const abs = Math.abs(rounded);
  const grouped = abs.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return `${sign}${grouped} ₽`;
}

export function formatPercent(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  return `${String(rounded).replace(".", ",")}%`;
}

export function formatQty(qty: number, unit: "g" | "ml" | "pcs"): string {
  if (unit === "pcs") {
    const n = Math.round(qty * 10) / 10;
    return `${n} шт`;
  }
  if (unit === "ml") {
    if (qty >= 1000) {
      const liters = Math.round((qty / 1000) * 10) / 10;
      return `${String(liters).replace(".", ",")} л`;
    }
    return `${Math.round(qty)} мл`;
  }
  if (qty >= 1000) {
    const kg = Math.round((qty / 1000) * 10) / 10;
    return `${String(kg).replace(".", ",")} кг`;
  }
  return `${Math.round(qty)} г`;
}

export function formatDateRu(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function addMonths(iso: string, months: number): string {
  const date = new Date(iso);
  date.setMonth(date.getMonth() + months);
  return date.toISOString();
}

export function addDays(iso: string, days: number): string {
  const date = new Date(iso);
  date.setDate(date.getDate() + days);
  return date.toISOString();
}

export function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}
