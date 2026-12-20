import Link from "next/link";
import { config } from "@/config";

export function SiteFooter() {
  const email = config.legal.supportEmail;

  return (
    <footer className="site-footer">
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
      </p>
    </footer>
  );
}
