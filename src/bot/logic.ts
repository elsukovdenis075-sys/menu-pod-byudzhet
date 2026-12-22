import { config, publicConfig } from "@/config";
import { generateMenu } from "@/lib/engine/generate";
import { shoppingMessage } from "@/lib/engine/shopping";
import { formatDateRu, formatRub } from "@/lib/format";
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
  const target = recipeId ? dishes.find((item) => item.dish.recipeId === recipeId) : dishes[0];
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
    "Подписку можно отменить в любой момент командой /cancel или в кабинете в 1 клик.",
  ]
    .filter(Boolean)
    .join("\n");
}

export function handleBotAction(session: SessionRecord | null, action: string, data?: BotData, extra?: string): BotReply {
  const cfg = publicConfig();
  if (action === "open_quiz") {
    return {
      text: "Откройте главную и соберите меню: режим, бюджет и магазин.",
      href: "/",
      buttons: [{ label: "На главную", action: "open_quiz" }],
    };
  }
  if (action === "open_pay") {
    return {
      text: `Оформление подписки ${cfg.brandName}: сначала ${cfg.trial.label}, затем выбранный тариф. Отмена в 1 клик.`,
      href: "/checkout/",
      buttons: [{ label: "Перейти к оплате", action: "open_pay" }],
    };
  }
  if (action === "open_cabinet") {
    return {
      text: "Кабинет открывается на сайте после оплаты.",
      href: "/cabinet/",
      buttons: [{ label: "Открыть кабинет", action: "open_cabinet" }],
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
          ? `Меню уже собрано: ${formatRub(menu.total)} из ${formatRub(menu.budget)}. Можно посмотреть его здесь, а чтобы сохранить и получать обновления — оформите подписку. Сначала ${cfg.trial.label}.`
          : `Это ${cfg.brandName}. Меню и обновления будут приходить в Telegram и MAX. Сначала соберите меню на сайте.`,
        buttons: menu
          ? [
              { label: "Посмотреть меню", action: "current" },
              { label: "Список покупок", action: "shopping" },
              { label: "Оформить подписку", action: "open_pay" },
              { label: "Помощь", action: "help" },
            ]
          : [
              { label: "Собрать меню", action: "open_quiz" },
              { label: "Помощь", action: "help" },
            ],
      };
    }
    return {
      text: `С возвращением в ${cfg.brandName}. Меню, рецепты и список покупок живут здесь. Обновление приходит само: ${cfg.menuUpdateLabel}.`,
      buttons: [
        { label: "Текущее меню", action: "current" },
        { label: "Список покупок", action: "shopping" },
        { label: "Рецепты", action: "recipes" },
        { label: "Пересобрать неделю", action: "rebuild" },
        { label: "Подписка", action: "subscription" },
        { label: "Канал", action: "channel" },
      ],
    };
  }

  if (action === "help") {
    return {
      text: helpText(cfg),
      buttons: [{ label: "Назад", action: "menu_home" }],
    };
  }

  if (action === "channel") {
    return {
      text: `${cfg.telegram.channelInviteText}\n${cfg.telegram.channelUrl}\n\nКанал не обязателен: меню выдаём и без подписки на него.`,
      buttons: [{ label: "Назад", action: "menu_home" }],
    };
  }

  if (!session.paid && action !== "current" && action !== "shopping" && action !== "recipes" && !action.startsWith("recipe:")) {
    return {
      text: menu
        ? "Полное меню уже можно посмотреть здесь. Сохранить его, пересобрать неделю и получать обновления можно после оплаты."
        : "Сначала соберите меню на сайте. После этого его можно посмотреть здесь.",
      buttons: menu
        ? [
            { label: "Посмотреть меню", action: "current" },
            { label: "Оформить подписку", action: "open_pay" },
          ]
        : [
            { label: "Собрать меню", action: "open_quiz" },
            { label: "Помощь", action: "help" },
          ],
    };
  }

  if (action === "current") {
    if (!menu) return { text: "Текущего меню пока нет. Соберите неделю на сайте.", buttons: [{ label: "Собрать меню", action: "open_quiz" }] };
    return { text: menuSummary(menu), buttons: [{ label: "Список покупок", action: "shopping" }, { label: "Рецепты", action: "recipes" }] };
  }

  if (action === "shopping") {
    if (!menu) return { text: "Списка покупок пока нет.", buttons: [{ label: "Собрать меню", action: "open_quiz" }] };
    return {
      text: shoppingMessage(cfg.brandName, menu.budget, menu.total, menu.shopping, menu.storeTitle, menu.priceNote),
      buttons: session.paid
        ? [{ label: "Отметить покупки на сайте", action: "open_cabinet" }]
        : [{ label: "Оформить подписку", action: "open_pay" }],
    };
  }

  if (action === "recipes") {
    if (!menu) return { text: "Рецептов пока нет.", buttons: [{ label: "Собрать меню", action: "open_quiz" }] };
    const first = menu.days[0]?.dishes[0];
    return {
      text: recipeText(menu, extra || first?.recipeId),
      buttons: menu.days.flatMap((day) =>
        day.dishes.slice(0, 1).map((dish) => ({ label: `${day.dayName}: ${dish.name}`, action: `recipe:${dish.recipeId}` })),
      ),
    };
  }

  if (action.startsWith("recipe:")) {
    if (!menu) return { text: "Рецептов пока нет." };
    return { text: recipeText(menu, action.slice(7)), buttons: [{ label: "Все рецепты", action: "recipes" }] };
  }

  if (action === "rebuild" || action === "update") {
    if (!session.quiz) return { text: "Анкета не найдена. Соберите меню на сайте.", buttons: [{ label: "Собрать меню", action: "open_quiz" }] };
    const recentIds = (data?.getMenuHistory() ?? []).slice(0, 3).flatMap((item) => item.days.flatMap((day) => day.dishes.map((dish) => dish.recipeId)));
    const next = generateMenu(session.quiz, { seed: `${session.id}:${Date.now()}`, recentIds, weekOffset: (data?.getMenuHistory() ?? []).length });
    data?.saveMenu(next);
    data?.markGenerated();
    return {
      text: `${action === "update" ? "Пришло обновлённое меню на новую неделю.\n\n" : "Неделя пересобрана.\n\n"}${menuSummary(next)}`,
      buttons: [{ label: "Список покупок", action: "shopping" }],
    };
  }

  if (action === "history") {
    const history = data?.getMenuHistory() ?? [];
    if (!history.length) return { text: "Прошлых меню пока нет." };
    return {
      text: history
        .map((item, index) => `${index + 1}. ${formatDateRu(item.createdAt)} — ${formatRub(item.total)}, экономия ${formatRub(Math.max(0, item.savings))}`)
        .join("\n"),
    };
  }

  if (action === "subscription") {
    const plan = session.plan ? config.plans[session.plan] : null;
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
          ? [{ label: "Отменить подписку", action: "cancel" }]
          : [{ label: "Возобновить (тест)", action: "resume" }],
    };
  }

  if (action === "cancel") {
    data?.cancelSubscription();
    return { text: "Подписка отменена. Доступ сохранится до конца уже оплаченного периода, новые списания не пройдут." };
  }

  if (action === "resume") {
    data?.resumeSubscription();
    return { text: "Подписка снова активна. Это тестовое возобновление." };
  }

  return handleBotAction(session, "menu_home", data);
}
