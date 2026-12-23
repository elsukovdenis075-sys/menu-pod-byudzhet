import { config, discountedPrice, getPromo, publicConfig } from "@/config";
import { generateMenu } from "@/lib/engine/generate";
import { shoppingMessage } from "@/lib/engine/shopping";
import { dishCountLabel, formatDateRu, formatRub } from "@/lib/format";
import { siteUrl } from "@/lib/paths";
import type { GeneratedMenu, SessionRecord } from "@/lib/types";
import { MEAL_TITLES } from "@/lib/types";

export type BotReply = {
  text: string;
  buttons?: { label: string; action: string }[];
  href?: string;
};

export type BotData = {
  getCurrentMenu: () => GeneratedMenu | null;
  getMenuHistory: () => GeneratedMenu[];
  saveMenu: (menu: GeneratedMenu) => void;
  markGenerated: () => void;
  cancelSubscription: () => SessionRecord | null;
  resumeSubscription: () => SessionRecord | null;
};

const HOME_BUTTONS = [
  { label: "Моё меню", action: "my_menu" },
  { label: "Список покупок", action: "shopping" },
  { label: "Подписка", action: "subscription" },
  { label: "Помощь", action: "help" },
];

export function menuSummary(menu: GeneratedMenu): string {
  const lines = [
    `${config.brandName}: ${menu.modeTitle || "меню на неделю"}`,
    menu.storeTitle ? `Магазин: ${menu.storeTitle}` : "",
    `Список покупок: ${formatRub(menu.total)} из ${formatRub(menu.budget)}`,
    menu.overBudget ? menu.statusText : `Экономия за неделю: ${formatRub(menu.savings)}`,
    `Экономия за месяц: около ${formatRub(menu.monthlySavings)}`,
  ];
  if (menu.pantrySavings > 0) {
    lines.push(`Дома уже есть → −${formatRub(menu.pantrySavings)} с чека`);
  }
  if (menu.pleasant.length) {
    lines.push(`Влезло из вкусного: ${menu.pleasant.map((item) => item.name).join(", ")}`);
  }
  if (menu.showKbju) {
    const days = menu.dayMacros ?? [];
    const avg = (key: "kcal" | "protein" | "fat" | "carbs") =>
      days.length ? Math.round(days.reduce((sum, day) => sum + day[key], 0) / days.length) : 0;
    lines.push(`КБЖУ в среднем за день: ${avg("kcal")} ккал, белки ${menu.avgProtein || avg("protein")} г, жиры ${avg("fat")} г, углеводы ${avg("carbs")} г`);
  }
  if (menu.priceNote) lines.push(menu.priceNote);
  lines.push("");
  for (const day of menu.days) {
    lines.push(day.dayName);
    for (const dish of day.dishes) {
      lines.push(`• ${MEAL_TITLES[dish.meal]}: ${dish.name}`);
    }
    lines.push("");
  }
  return lines.join("\n").trim();
}

export function recipeText(menu: GeneratedMenu, recipeId?: string): string {
  const dishes = menu.days.flatMap((day) => day.dishes.map((dish) => ({ day: day.dayName, dish })));
  const target = (recipeId ? dishes.find((item) => item.dish.recipeId === recipeId) : null) ?? dishes[0];
  if (!target) return "Рецептов пока нет. Сначала соберите меню.";
  const { dish } = target;
  return [
    `${dish.name}`,
    `${target.day} · ${MEAL_TITLES[dish.meal]} · ${dish.minutes} мин`,
    dish.portionsLabel,
    menu.showKbju ? `${dish.kcal} ккал · Б ${dish.protein ?? 0} · Ж ${dish.fat ?? 0} · У ${dish.carbs ?? 0}` : "",
    "",
    "Ингредиенты:",
    ...dish.ingredients.map((item) => `• ${item.name} — ${item.displayQty}`),
    "",
    "Как готовить:",
    ...dish.steps.map((step, index) => `${index + 1}. ${step}`),
  ].join("\n");
}

function helpText(cfg: ReturnType<typeof publicConfig>): string {
  return [
    `Помощь ${cfg.brandName}`,
    cfg.messengers.availability,
    `Поддержка: ${cfg.legal.supportTelegram}`,
    cfg.legal.supportTelegramUrl,
    cfg.legal.supportEmail ? `Email: ${cfg.legal.supportEmail}` : "",
    `Сайт: ${siteUrl()}`,
    "Подписку можно отменить в любой момент в разделе «Подписка» или в кабинете в 1 клик.",
  ]
    .filter(Boolean)
    .join("\n");
}

function tariffLines(promo?: string): string[] {
  const applied = getPromo(promo);
  return (["month", "quarter", "year"] as const).map((plan) => {
    const price = discountedPrice(plan, promo);
    const period = plan === "month" ? "мес" : plan === "quarter" ? "3 мес" : "год";
    const base = applied ? ` (было ${formatRub(config.prices[plan])})` : "";
    return `• ${formatRub(price)} / ${period}${base} — ${config.plans[plan].savings}`;
  });
}

export function handleBotAction(session: SessionRecord | null, action: string, data?: BotData, extra?: string): BotReply {
  const cfg = publicConfig();
  if (action === "open_quiz") {
    return {
      text: "Откройте главную и соберите меню: режим, бюджет и магазин.",
      href: "/",
      buttons: HOME_BUTTONS,
    };
  }
  if (action === "open_pay") {
    const promo = extra && getPromo(extra) ? extra : "";
    return {
      text: [`Оформление подписки ${cfg.brandName}. Тарифы от 349 ₽.`, ...tariffLines(promo), "Отмена в 1 клик."].join("\n"),
      href: promo ? `/checkout/?promo=${encodeURIComponent(promo)}` : "/checkout/",
      buttons: [{ label: "Перейти к оплате", action: "open_pay" }, { label: "Подписка", action: "subscription" }],
    };
  }
  if (action === "open_cabinet") {
    return {
      text: "Кабинет открывается на сайте после оплаты.",
      href: "/cabinet/",
      buttons: HOME_BUTTONS,
    };
  }

  if (!session) {
    return {
      text: `Здравствуйте! Это ${cfg.brandName}. Здесь будет меню на неделю, список покупок и обновления в Telegram и MAX.\n\nСначала соберите меню на сайте — это занимает пару минут.`,
      buttons: [
        { label: "Собрать меню", action: "open_quiz" },
        { label: "Помощь", action: "help" },
      ],
    };
  }

  const menu = data?.getCurrentMenu() ?? null;

  if (action === "start" || action === "menu_home") {
    if (!session.paid) {
      return {
        text: menu
          ? `Меню уже собрано: ${formatRub(menu.total)} из ${formatRub(menu.budget)}. Можно открыть «Моё меню» или список покупок. Сохранить неделю и получать обновления можно после оплаты. Тарифы от 349 ₽.`
          : `Это ${cfg.brandName}. Меню и обновления будут приходить в Telegram и MAX. Сначала соберите меню на сайте.`,
        buttons: HOME_BUTTONS,
      };
    }
    return {
      text: `С возвращением в ${cfg.brandName}. Меню, рецепты и список покупок живут здесь. Обновление приходит само: ${cfg.menuUpdateLabel}.`,
      buttons: HOME_BUTTONS,
    };
  }

  if (action === "help") {
    return {
      text: helpText(cfg),
      buttons: HOME_BUTTONS,
    };
  }

  if (action === "my_menu" || action === "current") {
    if (!menu) {
      return { text: "Текущего меню пока нет. Соберите неделю на сайте.", buttons: [{ label: "Собрать меню", action: "open_quiz" }, { label: "Помощь", action: "help" }] };
    }
    if (!session.paid) {
      return {
        text: `Ваше меню на 7 дней готово: ${dishCountLabel(menu.days.reduce((sum, day) => sum + day.dishes.length, 0))}, корзина ${formatRub(menu.total)} из ${formatRub(menu.budget)}. Полные рецепты и список покупок открываются после оплаты.`,
        href: "/checkout/",
        buttons: [{ label: "Открыть меню и список покупок — 349 ₽", action: "open_pay" }, { label: "Помощь", action: "help" }],
      };
    }
    return {
      text: menuSummary(menu),
      buttons: [
        { label: "Рецепты", action: "recipes" },
        { label: "Собрать новую неделю", action: "rebuild" },
        { label: "Список покупок", action: "shopping" },
        { label: "В начало", action: "menu_home" },
      ],
    };
  }

  if (action === "shopping") {
    if (!menu) return { text: "Списка покупок пока нет.", buttons: HOME_BUTTONS };
    if (!session.paid) {
      return {
        text: "Список покупок откроется после оплаты. Сначала можно посмотреть превью меню на сайте.",
        href: "/checkout/",
        buttons: [{ label: "Открыть меню и список покупок — 349 ₽", action: "open_pay" }, { label: "В начало", action: "menu_home" }],
      };
    }
    return {
      text: shoppingMessage(cfg.brandName, menu.budget, menu.total, menu.shopping, menu.storeTitle, menu.priceNote),
      buttons: session.paid
        ? [{ label: "Отметить покупки на сайте", action: "open_cabinet" }, { label: "В начало", action: "menu_home" }]
        : [{ label: "Оформить подписку", action: "open_pay" }, { label: "В начало", action: "menu_home" }],
    };
  }

  if (action === "recipes") {
    if (!menu) return { text: "Рецептов пока нет.", buttons: HOME_BUTTONS };
    if (!session.paid) {
      return {
        text: "Рецепты и граммовки открываются после оплаты.",
        href: "/checkout/",
        buttons: [{ label: "Открыть меню и список покупок — 349 ₽", action: "open_pay" }, { label: "Моё меню", action: "my_menu" }],
      };
    }
    const recipeId = extra && menu.days.some((day) => day.dishes.some((dish) => dish.recipeId === extra)) ? extra : undefined;
    return {
      text: recipeText(menu, recipeId),
      buttons: [
        ...menu.days.flatMap((day) =>
          day.dishes.slice(0, 1).map((dish) => ({ label: `${day.dayName}: ${dish.name}`, action: `recipe:${dish.recipeId}` })),
        ),
        { label: "Моё меню", action: "my_menu" },
      ],
    };
  }

  if (action.startsWith("recipe:")) {
    if (!menu) return { text: "Рецептов пока нет." };
    return { text: recipeText(menu, action.slice(7)), buttons: [{ label: "Все рецепты", action: "recipes" }, { label: "Моё меню", action: "my_menu" }] };
  }

  if (action === "rebuild" || action === "update") {
    if (!session.quiz) return { text: "Анкета не найдена. Соберите меню на сайте.", buttons: [{ label: "Собрать меню", action: "open_quiz" }] };
    const history = data?.getMenuHistory() ?? [];
    const recentIds = history.slice(0, 3).flatMap((item) => item.days.flatMap((day) => day.dishes.map((dish) => dish.recipeId)));
    const next = generateMenu(session.quiz, { seed: `${session.id}:${Date.now()}`, recentIds, weekOffset: history.length + 1 });
    data?.saveMenu(next);
    data?.markGenerated();
    return {
      text: `${action === "update" ? "Пришло обновлённое меню на новую неделю.\n\n" : "Новая неделя собрана. Меню обновлено.\n\n"}${menuSummary(next)}`,
      buttons: [
        { label: "Рецепты", action: "recipes" },
        { label: "Список покупок", action: "shopping" },
        { label: "Моё меню", action: "my_menu" },
      ],
    };
  }

  if (action === "subscription") {
    const plan = session.plan ? config.plans[session.plan] : null;
    const promo = extra && getPromo(extra) ? extra : "";
    if (!session.paid) {
      return {
        text: [
          `Подписка ${cfg.brandName}`,
          "Тарифы от 349 ₽:",
          ...tariffLines(promo),
          promo ? `Промокод ${promo} учтён.` : "Если есть промокод, введите его в поле ниже или на странице оплаты.",
          "Отменить можно в любой момент в 1 клик.",
        ].join("\n"),
        href: promo ? `/checkout/?promo=${encodeURIComponent(promo)}` : "/checkout/",
        buttons: [
          { label: "Оформить подписку", action: "open_pay" },
          { label: "Помощь", action: "help" },
        ],
      };
    }
    return {
      text: [
        `Подписка: ${session.subscriptionStatus === "active" ? "активна" : "отменена"}`,
        plan ? `Тариф: ${plan.title}, ${formatRub(config.prices[session.plan!])}` : "Тариф не выбран",
        session.nextChargeAt ? `Следующее списание: ${formatDateRu(session.nextChargeAt)}` : "",
        `Обновление меню: ${cfg.menuUpdateLabel}`,
        "Отменить можно в любой момент в 1 клик.",
      ]
        .filter(Boolean)
        .join("\n"),
      buttons:
        session.subscriptionStatus === "active"
          ? [{ label: "Отменить подписку", action: "cancel" }, { label: "В начало", action: "menu_home" }]
          : [{ label: "Возобновить (тест)", action: "resume" }, { label: "В начало", action: "menu_home" }],
    };
  }

  if (action === "cancel") {
    data?.cancelSubscription();
    return { text: "Подписка отменена. Доступ сохранится до конца уже оплаченного периода, новые списания не пройдут.", buttons: HOME_BUTTONS };
  }

  if (action === "resume") {
    data?.resumeSubscription();
    return { text: "Подписка снова активна. Это тестовое возобновление.", buttons: HOME_BUTTONS };
  }

  return handleBotAction(session, "menu_home", data);
}
