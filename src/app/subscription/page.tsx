import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/LegalPage";
import { SupportContacts } from "@/components/SupportContacts";
import { config } from "@/config";
import { formatRub } from "@/lib/format";

export const metadata: Metadata = {
  title: `Правила подписки · ${config.brandName}`,
};

export default function SubscriptionRulesPage() {
  return (
    <LegalPage title="Правила подписки, продления и отмены">
      <p>
        Эти правила объясняют, как работает подписка «{config.brandName}», когда списывается оплата и как её остановить.
        Они дополняют <Link href="/offer">публичную оферту</Link>.
      </p>

      <h2>1. Периоды и цены</h2>
      <p>Подписка одна, отличаются только срок и сумма оплаты:</p>
      <ul>
        <li>
          {config.plans.month.title}: {formatRub(config.prices.month)} за {config.plans.month.periodLabel}
        </li>
        <li>
          {config.plans.quarter.title}: {formatRub(config.prices.quarter)} за {config.plans.quarter.periodLabel}
        </li>
        <li>
          {config.plans.year.title}: {formatRub(config.prices.year)} за {config.plans.year.periodLabel}
        </li>
      </ul>
      <p>
        Можно начать с пробного периода: {config.trial.label}. Затем списывается стоимость выбранного тарифа. Отменить
        продление можно в 1 клик в кабинете.
      </p>
      <p>
        При оформлении без пробного периода сейчас списывается полная стоимость выбранного периода. Следующее списание
        будет той же суммой за тот же срок, если подписку не отменить.
      </p>

      <h2>2. Что входит в подписку</h2>
      <p>
        После оплаты открываются меню, рецепты, список покупок, кабинет и обновления. Новое меню готовится по текущему
        ритму сервиса: {config.menuUpdateLabel}. Подписка на канал не нужна.
      </p>

      <h2>3. Как отменить</h2>
      <p>Отменить продление можно в любой момент, без писем, звонков и скрытых шагов:</p>
      <ul>
        <li>в кабинете нажмите «Отменить подписку» — это один клик;</li>
        <li>в Telegram или MAX откройте «Моё меню» и выберите отмену подписки или отправьте команду /cancel.</li>
      </ul>
      <p>
        После отмены новые списания не выполняются. Уже оплаченный период остаётся доступным до даты окончания. Если
        передумаете, подписку можно возобновить в кабинете.
      </p>

      <h2>4. Если списание не нужно</h2>
      <p>
        Отмените подписку до даты следующего списания. Дата следующего платежа видна в кабинете после оплаты. Если списание
        прошло по ошибке или доступ не открылся, напишите в поддержку.
      </p>

      <h2>5. Поддержка</h2>
      <p>
        Исполнитель: {config.legal.legalName}, ИНН {config.legal.inn}, ОГРНИП {config.legal.ogrnip}.
      </p>
      <SupportContacts />
    </LegalPage>
  );
}
