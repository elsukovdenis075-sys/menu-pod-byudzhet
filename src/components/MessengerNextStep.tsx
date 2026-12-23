import { config } from "@/config";

export function MessengerNextStep() {
  return (
    <section className="card messenger-card">
      <p className="hero-kicker">Следующий шаг</p>
      <h2 className="serif text-[26px] leading-tight">Получайте меню и список покупок в любимом мессенджере</h2>
      <div className="messenger-grid">
        <a className="messenger-btn" href={config.messengers.telegramBotUrl} target="_blank" rel="noreferrer">
          <strong>Открыть в Telegram</strong>
          <span>@{config.messengers.telegramBotUsername}</span>
        </a>
        <a className="messenger-btn messenger-btn-max" href={config.messengers.maxBotUrl} target="_blank" rel="noreferrer">
          <strong>Открыть в MAX</strong>
          <span>@{config.messengers.maxBotUsername}</span>
        </a>
      </div>
    </section>
  );
}
