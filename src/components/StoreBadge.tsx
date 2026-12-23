import type { StoreId } from "@/config";

const STORE_MARK: Record<
  StoreId,
  { bg: string; fg: string; mark: string; accent?: string }
> = {
  pyaterochka: { bg: "#E31C23", fg: "#fff", mark: "5", accent: "#8DC63F" },
  magnit: { bg: "#E30613", fg: "#fff", mark: "М" },
  perekrestok: { bg: "#5C2D91", fg: "#fff", mark: "П" },
  lenta: { bg: "#0033A0", fg: "#FFD100", mark: "Л" },
  vkusvill: { bg: "#2E7D32", fg: "#fff", mark: "ВВ" },
  auchan: { bg: "#E30613", fg: "#fff", mark: "А" },
  dixy: { bg: "#F15A22", fg: "#fff", mark: "Д" },
  okey: { bg: "#E30613", fg: "#fff", mark: "ОК" },
  any: { bg: "#0E4F32", fg: "#fff", mark: "···" },
  chizhik: { bg: "#F5C400", fg: "#1A1A1A", mark: "Ч" },
  svetofor: { bg: "#2E7D32", fg: "#F5C400", mark: "С" },
  yarche: { bg: "#FF6A00", fg: "#fff", mark: "Я" },
  atak: { bg: "#E30613", fg: "#fff", mark: "АТ" },
  metro: { bg: "#003DA5", fg: "#FFD100", mark: "M" },
  spar: { bg: "#007A33", fg: "#fff", mark: "S" },
  magnolia: { bg: "#C2185B", fg: "#fff", mark: "Мг" },
};

export function StoreBadge({ storeId, size = 36 }: { storeId: StoreId; size?: number }) {
  const mark = STORE_MARK[storeId] ?? STORE_MARK.any;
  return (
    <svg
      className="store-badge"
      width={size}
      height={size}
      viewBox="0 0 36 36"
      aria-hidden="true"
    >
      <rect width="36" height="36" rx="10" fill={mark.bg} />
      {mark.accent ? <circle cx="27" cy="9" r="5" fill={mark.accent} /> : null}
      <text
        x="18"
        y="23"
        textAnchor="middle"
        fill={mark.fg}
        fontSize={mark.mark.length > 1 ? 11 : 16}
        fontWeight="800"
        fontFamily="Manrope, Segoe UI, sans-serif"
      >
        {mark.mark}
      </text>
    </svg>
  );
}
