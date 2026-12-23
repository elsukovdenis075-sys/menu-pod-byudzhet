/**
 * Единственное место, где задаются бренд, цены, реквизиты, ссылки и отзывы.
 * Чтобы сменить название, тарифы, контакты или тексты отзывов — правьте только этот файл
 * (цены продуктов можно поправить в `src/lib/catalog/products.ts`).
 */

export const BRAND_NAME = "Рацио";

export const config = {
  brandName: BRAND_NAME,
  tagline: "Рацион на неделю под ваш бюджет — с точным списком покупок",
  locale: "ru-RU",
  currency: "RUB",

  prices: {
    month: 349,
    quarter: 790,
    year: 1990,
  },

  plans: {
    month: {
      id: "month" as const,
      title: "Месяц",
      periodLabel: "1 месяц",
      months: 1,
      hint: "Вариант без длинного обязательства",
      savings: "В среднем экономит 2 950 ₽/мес на продуктах",
    },
    quarter: {
      id: "quarter" as const,
      title: "Квартал",
      periodLabel: "3 месяца",
      months: 3,
      hint: "~263 ₽/мес",
      badge: "Популярный",
      preselected: true,
      savings: "В среднем экономит 8 850 ₽ за 3 месяца",
    },
    year: {
      id: "year" as const,
      title: "Год",
      periodLabel: "12 месяцев",
      months: 12,
      hint: "~166 ₽/мес",
      badge: "Выгоднее за месяц",
      savings: "В среднем экономит 35 400 ₽ в год",
    },
  },

  legal: {
    legalName: "Индивидуальный предприниматель Елсуков Денис Владиславович",
    shortName: "ИП Елсуков Денис Владиславович",
    inn: "526109219398",
    ogrnip: "326527500158536",
    supportTelegram: "@denis_elsukov",
    supportTelegramUrl: "https://t.me/denis_elsukov",
    supportEmail: (process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "").trim(),
  },

  telegram: {
    botUsername: "racio_menu_bot",
    botUrl: "https://t.me/racio_menu_bot",
    referralUrl: "https://t.me/racio_menu_bot?start=ref_demo",
    channelUsername: "family_menu_ideas",
    channelUrl: "https://t.me/family_menu_ideas",
    channelInviteText: "Полезные идеи на неделю и спокойные напоминания — без обязательной подписки.",
  },

  messengers: {
    telegramLabel: "Telegram",
    maxLabel: "MAX",
    availability: "Рацио доступен в Telegram и MAX.",
    telegramBotUsername: "racio_menu_bot",
    telegramBotUrl: "https://t.me/racio_menu_bot",
    maxBotUsername: "id526109219398_2_bot",
    maxBotUrl: "https://max.ru/id526109219398_2_bot",
  },

  expectedMonthlySavings: 2950,

  /** Один ритм обновления меню: каждую неделю, в понедельник утром. */
  menuUpdateRhythm: "weekly" as const,
  menuUpdateWeekday: 1,
  menuUpdateHourLocal: 8,
  menuUpdateLabel: "каждое воскресенье вечером готовим меню на новую неделю и присылаем в ваш Telegram или MAX в понедельник утром",

  landing: {
    offer: "Рацион на неделю под ваш бюджет — с точным списком покупок",
    offerLead:
      "Укажите сумму и магазин: получите простое меню из обычных продуктов и перестанете переплачивать.",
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
      "Список по отделам магазина приходит в Telegram и MAX.",
    ],
    savingsMonthMin: 2950,
    savingsMonthMax: 2950,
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
      author: "Праздничный стол",
      role: "Новогодний стол",
      text: "Собрали салаты и горячее без лишних трат. Список короткий, а стол выглядит празднично.",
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
      title: "Любой другой магазин",
      factor: 1,
      description: "Средние цены по рынку",
    },
    {
      id: "svetofor" as const,
      title: "Светофор",
      factor: 0.83,
      description: "Глубокий дискаунтер",
    },
    {
      id: "yarche" as const,
      title: "Ярче!",
      factor: 0.92,
      description: "Дискаунтер у дома",
    },
    {
      id: "dixy" as const,
      title: "Дикси",
      factor: 0.97,
      description: "Массовая сеть у дома",
    },
    {
      id: "atak" as const,
      title: "Атак",
      factor: 0.97,
      description: "Супермаркет формата Ашан",
    },
    {
      id: "auchan" as const,
      title: "Ашан",
      factor: 0.96,
      description: "Гипермаркет",
    },
    {
      id: "lenta" as const,
      title: "Лента",
      factor: 1,
      description: "Гипермаркет и супермаркет",
    },
    {
      id: "okey" as const,
      title: "О’КЕЙ",
      factor: 1.03,
      description: "Гипермаркет",
    },
    {
      id: "metro" as const,
      title: "METRO",
      factor: 0.99,
      description: "Cash & carry, выгоднее крупной фасовкой",
    },
    {
      id: "spar" as const,
      title: "SPAR",
      factor: 1.07,
      description: "Супермаркет чуть выше среднего",
    },
    {
      id: "magnolia" as const,
      title: "Магнолия",
      factor: 1.1,
      description: "Московский магазин у дома",
    },
  ],

  quickStoreIds: ["pyaterochka", "magnit", "perekrestok", "lenta", "vkusvill", "auchan", "dixy", "okey", "any"] as const,

  childPortionFactor: 0.6,
  targetSavingsMin: 0.1,
  targetSavingsMax: 0.2,

  rateLimit: {
    generatePerMinute: 8,
    generatePerHour: 40,
  },
} as const;

/**
 * Партнёрские ссылки доставки.
 * Чтобы подключить реальные affiliate URL и промокоды, вставьте их в поля url и promo —
 * кнопки под списком покупок подхватят значения сразу, без правок вёрстки.
 */
export const PARTNER_LINKS = {
  kuper: {
    id: "kuper" as const,
    title: "Купер",
    button: "Заказать продукты в Купере",
    // Вставьте партнёрскую ссылку Купера:
    url: "https://kuper.ru/",
    // Вставьте промокод, если он есть:
    promo: "",
    note: "Скидка на первый заказ · доставка из Пятёрочки, Перекрёстка, Ленты и Ашана",
  },
  magnit: {
    id: "magnit" as const,
    title: "Магнит Доставка",
    button: "Магнит Доставка",
    // Вставьте партнёрскую ссылку Магнит Доставки:
    url: "https://dostavka.magnit.ru/",
    // Вставьте промокод, если он есть:
    promo: "",
    note: "−35% на первый заказ",
  },
  vkusvill: {
    id: "vkusvill" as const,
    title: "ВкусВилл",
    button: "ВкусВилл",
    // Вставьте партнёрскую ссылку ВкусВилл:
    url: "https://vkusvill.ru/",
    // Вставьте промокод, если он есть:
    promo: "",
    note: "Свежие продукты и ПП",
  },
} as const;

export type PlanId = keyof typeof config.prices;
export type StoreId = (typeof config.stores)[number]["id"];
export type PartnerId = keyof typeof PARTNER_LINKS;

export function isStoreId(value: unknown): value is StoreId {
  return typeof value === "string" && config.stores.some((store) => store.id === value);
}

export function getStore(id?: string | null) {
  return config.stores.find((store) => store.id === id) ?? config.stores.find((store) => store.id === config.defaultStore)!;
}

export function quickStores() {
  return config.quickStoreIds.map((id) => getStore(id));
}

export function extraStores() {
  const quick = new Set<string>(config.quickStoreIds);
  return config.stores.filter((store) => !quick.has(store.id));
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

/**
 * Промокоды для тарифов. Код сравнивается без учёта регистра.
 * percent — скидка от цены выбранного тарифа: 10, 50 или 100.
 * Чтобы добавить код, впишите его сюда — поле «Есть промокод?» подхватит значение само.
 */
export const PROMO_CODES = {
  RATIO10: { percent: 10, label: "−10%" },
  RATIO50: { percent: 50, label: "−50%" },
  FRIEND50: { percent: 50, label: "−50%" },
  RATIO100: { percent: 100, label: "−100%" },
  VIP100: { percent: 100, label: "−100%" },
} as const;

export type PromoCode = keyof typeof PROMO_CODES;

export function normalizePromoCode(value: string): string {
  return value.trim().toUpperCase();
}

export function getPromo(value?: string | null) {
  if (!value) return null;
  const code = normalizePromoCode(value);
  if (!(code in PROMO_CODES)) return null;
  return { code: code as PromoCode, ...PROMO_CODES[code as PromoCode] };
}

export function discountedPrice(plan: PlanId, promo?: string | null): number {
  const base = planPrice(plan);
  const applied = getPromo(promo);
  if (!applied) return base;
  return Math.max(0, Math.round(base * (1 - applied.percent / 100)));
}

export function promoDiscountRub(plan: PlanId, promo?: string | null): number {
  return Math.max(0, planPrice(plan) - discountedPrice(plan, promo));
}

export function partnerHref(partner: (typeof PARTNER_LINKS)[PartnerId]): string {
  if (!partner.promo) return partner.url;
  const join = partner.url.includes("?") ? "&" : "?";
  return `${partner.url}${join}promo=${encodeURIComponent(partner.promo)}`;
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
      botUrl: config.telegram.botUrl,
      referralUrl: config.telegram.referralUrl,
      channelUsername: config.telegram.channelUsername,
      channelUrl: config.telegram.channelUrl,
      channelInviteText: config.telegram.channelInviteText,
    },
    messengers: config.messengers,
    menuUpdateRhythm: config.menuUpdateRhythm,
    menuUpdateLabel: config.menuUpdateLabel,
    botLive: Boolean(process.env.TELEGRAM_BOT_TOKEN),
  };
}

export type PublicConfig = ReturnType<typeof publicConfig>;
