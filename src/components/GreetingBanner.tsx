"use client";

import { useEffect, useState } from "react";
import { greetingForHour, type GreetingCopy } from "@/lib/greeting";

export function GreetingBanner() {
  const [copy, setCopy] = useState<GreetingCopy | null>(null);

  useEffect(() => {
    const sync = () => setCopy(greetingForHour(new Date().getHours()));
    sync();
    const timer = window.setInterval(sync, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  if (!copy) {
    return <section className="greeting-banner greeting-pending" aria-hidden="true" />;
  }

  return (
    <section className={`greeting-banner greeting-${copy.part}`} aria-live="polite">
      <span className="greeting-icon" aria-hidden="true">
        {copy.icon}
      </span>
      <div>
        <p className="greeting-title">{copy.title}</p>
        <p className="greeting-text">{copy.text}</p>
      </div>
    </section>
  );
}
