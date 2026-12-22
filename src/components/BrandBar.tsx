"use client";

import { useEffect, useState, type MouseEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandMark } from "@/components/BrandMark";
import { config } from "@/config";
import { getSessionPayload } from "@/lib/client-store";

function isHomePath(pathname: string) {
  return pathname === "/" || pathname === "";
}

export function BrandBar({ href = "/" }: { href?: string }) {
  const pathname = usePathname();
  const [hasSaved, setHasSaved] = useState(false);
  const [paid, setPaid] = useState(false);

  useEffect(() => {
    function sync() {
      const data = getSessionPayload();
      setHasSaved(Boolean(data.menu));
      setPaid(Boolean(data.session?.paid));
    }

    sync();
    window.addEventListener("menu-pod-byudzhet-state", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("menu-pod-byudzhet-state", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  function scrollToSection(id: string) {
    return (event: MouseEvent<HTMLAnchorElement>) => {
      if (!isHomePath(pathname)) return;
      const section = document.getElementById(id);
      if (!section) return;
      event.preventDefault();
      section.scrollIntoView({ behavior: "smooth", block: "start" });
      window.history.replaceState(null, "", `${window.location.pathname}#${id}`);
    };
  }

  return (
    <header className="site-header">
      <Link href={href} className="site-brand no-underline">
        <BrandMark size={40} />
        <span className="serif font-semibold tracking-tight">{config.brandName}</span>
      </Link>
      <nav className="site-nav" aria-label="Основная навигация">
        <Link href="/#how-it-works" onClick={scrollToSection("how-it-works")}>
          Как работает
        </Link>
        <Link href="/result/?example=1">Пример меню</Link>
        <Link href="/#pricing" onClick={scrollToSection("pricing")}>
          Тарифы
        </Link>
        <Link href="/bot/">Бот</Link>
        {hasSaved ? (
          <Link href="/result/" className="plan-pill">
            Мой план
          </Link>
        ) : null}
        {paid ? <Link href="/cabinet">Личный кабинет</Link> : null}
      </nav>
    </header>
  );
}
