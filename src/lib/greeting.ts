export type DayPart = "morning" | "day" | "evening" | "night";

export type GreetingCopy = {
  part: DayPart;
  icon: string;
  title: string;
  text: string;
};

export function dayPartForHour(hour: number): DayPart {
  if (hour >= 5 && hour < 12) return "morning";
  if (hour >= 12 && hour < 17) return "day";
  if (hour >= 17 && hour < 23) return "evening";
  return "night";
}

export function greetingForHour(hour: number): GreetingCopy {
  const part = dayPartForHour(hour);
  if (part === "morning") {
    return {
      part,
      icon: "🌅",
      title: "Доброе утро!",
      text: "Отлично выглядишь — давай соберём вкусную неделю",
    };
  }
  if (part === "day") {
    return {
      part,
      icon: "☀️",
      title: "Привет!",
      text: "Замечательно выглядишь сегодня — соберём меню без лишних трат?",
    };
  }
  if (part === "evening") {
    return {
      part,
      icon: "🌙",
      title: "Добрый вечер!",
      text: "Освободим неделю от вопроса «что приготовить»?",
    };
  }
  return {
    part,
    icon: "✨",
    title: "Доброй ночи!",
    text: "Соберём спокойную неделю — без спешки и лишних трат",
  };
}
