import { config } from "@/config";

export function SupportContacts({ prefix = "Поддержка" }: { prefix?: string }) {
  const email = config.legal.supportEmail;

  return (
    <p>
      {prefix}:{" "}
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
  );
}
