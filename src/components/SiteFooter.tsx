import Link from "next/link";
import { BrandMark } from "@/components/BrandMark";
import { config } from "@/config";

export function SiteFooter() {
  const email = config.legal.supportEmail;

  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
      <div className="site-footer-brand">
        <BrandMark size={36} />
        <div>
          <div className="serif text-[18px] text-[var(--ink)]">{config.brandName}</div>
          <p className="mt-1">{config.tagline}</p>
        </div>
      </div>
      <p>
        {config.legal.shortName} · ИНН {config.legal.inn} · ОГРНИП {config.legal.ogrnip}
      </p>
      <p className="site-footer-links">
        <Link href="/offer">Оферта</Link>
        <Link href="/privacy">Конфиденциальность</Link>
        <Link href="/subscription">Подписка</Link>
      </p>
      <p>
        Поддержка:{" "}
        <a href={config.legal.supportTelegramUrl} target="_blank" rel="noreferrer">
          Telegram {config.legal.supportTelegram}
        </a>
        {email ? (
          <>
            {" · "}
            <a href={`mailto:${email}`}>{email}</a>
          </>
        ) : null}
        {" · "}
        {config.messengers.availability}
      </p>
      </div>
    </footer>
  );
}
