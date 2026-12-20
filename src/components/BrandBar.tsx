import Link from "next/link";
import { config } from "@/config";

export function BrandBar({ href = "/" }: { href?: string }) {
  return (
    <div className="mb-5 flex items-center justify-between">
      <Link href={href} className="serif text-[22px] font-semibold tracking-tight no-underline">
        {config.brandName}
      </Link>
      <Link href="/bot" className="text-sm font-semibold text-[var(--muted)] no-underline">
        Моё меню
      </Link>
    </div>
  );
}
