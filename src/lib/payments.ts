import { config, planPrice, type PlanId } from "../config";
import { addMonths } from "./format";

export type ChargeRequest = {
  plan: PlanId;
  email: string;
  outcome: "success" | "fail";
};

export type ChargeResult = {
  ok: boolean;
  provider: "test";
  amount: number;
  nextChargeAt: string | null;
  message: string;
};

/** Адаптер оплаты: в первой версии тестовый контур, позже сюда подставляются ключи эквайринга. */
export async function charge(request: ChargeRequest): Promise<ChargeResult> {
  const amount = planPrice(request.plan);
  if (request.outcome === "fail") {
    return {
      ok: false,
      provider: "test",
      amount,
      nextChargeAt: null,
      message: "Тестовая оплата не прошла. Деньги не списаны, можно попробовать ещё раз.",
    };
  }
  const months = config.plans[request.plan].months;
  return {
    ok: true,
    provider: "test",
    amount,
    nextChargeAt: addMonths(new Date().toISOString(), months),
    message: `Тестовая оплата прошла. Чек уйдёт на ${request.email}.`,
  };
}
