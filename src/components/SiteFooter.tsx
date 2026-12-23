import Link from "next/link";
import { BrandMark } from "@/components/BrandMark";
import { config } from "@/config";

export function SiteFooter() {
  const email = config.legal.supportEmail;

  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="site-footer-brand">
          <BrandMark size={40} />
          <div>
            <div className="serif text-[20px] text-[var(--ink)]">{config.brandName}</div>
            <p className="mt-1">{config.tagline}</p>
          </div>
        </div>
        <div className="site-footer-cols">
          <div>
            <p className="site-footer-label">Документы</p>
            <p className="site-footer-links">
              <Link href="/offer">Оферта</Link>
              <Link href="/privacy">Конфиденциальность</Link>
              <Link href="/subscription">Подписка</Link>
            </p>
          </div>
          <div>
            <p className="site-footer-label">Поддержка и боты</p>
            <p className="site-footer-links">
              <a href={config.legal.supportTelegramUrl} target="_blank" rel="noreferrer">
                Telegram {config.legal.supportTelegram}
              </a>
              <a href={config.messengers.telegramBotUrl} target="_blank" rel="noreferrer">
                @{config.messengers.telegramBotUsername}
              </a>
              <a href={config.messengers.maxBotUrl} target="_blank" rel="noreferrer">
                MAX
              </a>
              {email ? <a href={`mailto:${email}`}>{email}</a> : null}
            </p>
          </div>
        </div>
        <p className="site-footer-legal">
          {config.legal.shortName} · ИНН {config.legal.inn} · ОГРНИП {config.legal.ogrnip}
        </p>
      </div>
    </footer>
  );
}
