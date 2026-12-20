"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { config } from "@/config";
import { getSessionPayload } from "@/lib/client-store";

function subscribe(onStoreChange: () => void) {
  window.addEventListener("menu-pod-byudzhet-state", onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    window.removeEventListener("menu-pod-byudzhet-state", onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

function getNavState() {
  const data = getSessionPayload();
  return `${data.menu ? "1" : "0"}${data.session?.paid ? "1" : "0"}`;
}

function getServerNavState() {
  return "00";
}

export function BrandBar({ href = "/" }: { href?: string }) {
  const navState = useSyncExternalStore(subscribe, getNavState, getServerNavState);
  const hasSaved = navState[0] === "1";
  const paid = navState[1] === "1";

  return (
    <header className="site-header">
      <Link href={href} className="serif text-[22px] font-semibold tracking-tight no-underline">
        {config.brandName}
      </Link>
      <nav className="site-nav" aria-label="Основная навигация">
        <Link href="/#tariffs">Тарифы</Link>
        {hasSaved ? <Link href="/result">Сохранённое</Link> : null}
        {paid ? <Link href="/cabinet">Личный кабинет</Link> : null}
      </nav>
    </header>
  );
}
