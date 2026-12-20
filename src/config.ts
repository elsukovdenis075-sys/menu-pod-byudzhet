/**
 * Единственное место, где задаются бренд, цены, реквизиты, ссылки и отзывы.
 * Чтобы сменить название, тарифы, контакты или тексты отзывов — правьте только этот файл
 * (цены продуктов можно поправить в `src/lib/catalog/products.ts`).
 */

export const BRAND_NAME = "Меню по бюджету";

export const config = {
  brandName: BRAND_NAME,
  tagline: "Меню на неделю под ваш бюджет — без лишних трат и вечернего «что приготовить»",
  locale: "ru-RU",
  currency: "RUB",

  prices: {
    month: 390,
    quarter: 990,
    year: 2990,
  },

  plans: {
    month: {
      id: "month" as const,
      title: "Месяц",
      periodLabel: "1 месяц",
      months: 1,
      hint: "Вариант без длинного обязательства",
    },
    quarter: {
      id: "quarter" as const,
      title: "Квартал",
      periodLabel: "3 месяца",
      months: 3,
      hint: "Меньше 1 000 ₽ за 3 месяца",
      badge: "Рекомендуем",
      preselected: true,
    },
    year: {
      id: "year" as const,
      title: "Год",
      periodLabel: "12 месяцев",
      months: 12,
      hint: "Самый выгодный по цене месяца",
      badge: "Выгоднее за месяц",
    },
  },

  legal: {
    legalName: "Индивидуальный предприниматель Елсуков Денис Владиславович",
    shortName: "ИП Елсуков Денис Владиславович",
    inn: "526109219398",
    ogrnip: "326527500158536",
    supportTelegram: "@denis_chelk",
    supportTelegramUrl: "https://t.me/denis_chelk",
    supportEmail: (process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "").trim(),
  },

  telegram: {
    botUsername: "family_menu_week_bot",
    channelUsername: "family_menu_ideas",
    channelUrl: "https://t.me/family_menu_ideas",
    channelInviteText: "Полезные идеи на неделю и спокойные напоминания — без обязательной подписки.",
  },

  /** Один ритм обновления меню: каждую неделю, в понедельник утром. */
  menuUpdateRhythm: "weekly" as const,
  menuUpdateWeekday: 1,
  menuUpdateHourLocal: 8,
  menuUpdateLabel: "каждое воскресенье вечером готовим меню на новую неделю и присылаем в ваш Telegram в понедельник утром",

  landing: {
    offer: "Соберите неделю еды под свой бюджет за пару минут",
    offerLead:
      "Выберите режим, ответьте на короткую анкету — и получите меню, рецепты и список покупок. То, что уже есть дома, вычтем из чека.",
    pains: [
      "Деньги утекают на спонтанные покупки и доставку.",
      "Продукты портятся, потому что не было понятного плана.",
      "Каждый вечер снова вопрос: что приготовить?",
      "Страшно, что экономия — это одна гречка и макароны.",
    ],
    solutions: [
      "Меню под бюджет собирается примерно за 2 минуты.",
      "Домашние запасы вычитаются из списка и из суммы.",
      "Любое блюдо можно заменить в один клик.",
      "Список по отделам магазина приходит в Telegram.",
    ],
    savingsMonthMin: 3000,
    savingsMonthMax: 5000,
  },

  /**
   * Примеры отзывов для главной. Замените их на живые отзывы клиентов здесь же —
   * достаточно поправить author, role и text.
   */
  reviewsNote: "Короткие примеры под разные режимы. Позже их можно заменить на живые отзывы клиентов.",
  reviews: [
    {
      author: "Семейная неделя",
      role: "Семейное",
      text: "Перестали каждый вечер спорить, что готовить. Список короткий, а в бюджет ещё и рыба влезла.",
    },
    {
      author: "После пар",
      role: "Для студентов",
      text: "Готовлю за 15 минут. Не нужно думать, что купить, и не заказываю доставку через день.",
    },
    {
      author: "Тренировочная неделя",
      role: "Для спортсменов",
      text: "Видно белок и КБЖУ по дню, при этом неделя не вылетает за обычный продуктовый бюджет.",
    },
    {
      author: "Спокойный бюджет",
      role: "Максимальная экономия",
      text: "Считаем каждый рубль спокойно. Еда привычная и сытная, без лишней суеты вокруг покупок.",
    },
  ],

  /** Сети магазинов и коэффициенты к базовым ценам каталога. Дефолт — Пятёрочка. */
  defaultStore: "pyaterochka" as const,
  stores: [
    {
      id: "chizhik" as const,
      title: "Чижик",
      factor: 0.85,
      description: "Самые низкие базовые цены",
    },
    {
      id: "magnit" as const,
      title: "Магнит",
      factor: 0.95,
      description: "Доступные цены рядом с домом",
    },
    {
      id: "pyaterochka" as const,
      title: "Пятёрочка",
      factor: 1,
      description: "Средние рыночные цены",
    },
    {
      id: "perekrestok" as const,
      title: "Перекрёсток",
      factor: 1.12,
      description: "Шире ассортимент, выше средний чек",
    },
    {
      id: "vkusvill" as const,
      title: "ВкусВилл",
      factor: 1.28,
      description: "Фермерские и более дорогие позиции",
    },
    {
      id: "any" as const,
      title: "Любой магазин",
      factor: 1,
      description: "Средние цены по рынку",
    },
  ],

  childPortionFactor: 0.6,
  targetSavingsMin: 0.1,
  targetSavingsMax: 0.2,

  rateLimit: {
    generatePerMinute: 8,
    generatePerHour: 40,
  },
} as const;

export type PlanId = keyof typeof config.prices;
export type StoreId = (typeof config.stores)[number]["id"];

export function isStoreId(value: unknown): value is StoreId {
  return typeof value === "string" && config.stores.some((store) => store.id === value);
}

export function getStore(id?: string | null) {
  return config.stores.find((store) => store.id === id) ?? config.stores.find((store) => store.id === config.defaultStore)!;
}

export function storePriceNote(storeTitle: string): string {
  return `Ориентир по ценам сети «${storeTitle}» и средним КБЖУ базовых продуктов — фактический чек и значения могут отличаться на 5–10% в зависимости от марки и региона.`;
}

export function planPrice(plan: PlanId): number {
  return config.prices[plan];
}

export function monthlyPrice(plan: PlanId): number {
  return Math.round(config.prices[plan] / config.plans[plan].months);
}

export function quarterVsThreeMonths(): { threeMonths: number; save: number } {
  const threeMonths = config.prices.month * 3;
  return { threeMonths, save: threeMonths - config.prices.quarter };
}

export function publicConfig() {
  return {
    brandName: config.brandName,
    tagline: config.tagline,
    prices: config.prices,
    plans: config.plans,
    legal: config.legal,
    telegram: {
      botUsername: process.env.TELEGRAM_BOT_USERNAME || config.telegram.botUsername,
      channelUsername: config.telegram.channelUsername,
      channelUrl: config.telegram.channelUrl,
      channelInviteText: config.telegram.channelInviteText,
    },
    menuUpdateRhythm: config.menuUpdateRhythm,
    menuUpdateLabel: config.menuUpdateLabel,
    botLive: Boolean(process.env.TELEGRAM_BOT_TOKEN),
  };
}

export type PublicConfig = ReturnType<typeof publicConfig>;
