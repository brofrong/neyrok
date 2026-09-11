export const TOKEN_RUB = 2.5;
export const USD_RUB = 82;
export const PRICE_AS_OF = "сентябрь 2026";

/** Typical aggregator markups used when a Russian retail quote is missing. */
export const MARKUP = {
  text: 3.5,
  image: 2.5,
  video: 4.0,
  audio: 2.5,
  music: 2.0,
} as const;

export function tokensFromRub(rub: number): number {
  return Math.max(1, Math.round(rub / TOKEN_RUB));
}

export function rubFromUsd(usd: number, markup: number): number {
  return Math.round(usd * USD_RUB * markup * 10) / 10;
}

export function formatRub(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  const text =
    Number.isInteger(rounded) || Math.abs(rounded - Math.round(rounded)) < 0.05
      ? Math.round(rounded).toString()
      : rounded.toFixed(1).replace(".", ",");
  return `${text} ₽`;
}

export function formatRubPrecise(value: number): string {
  if (value <= 0) return "0 ₽";
  if (value < 0.01) return `${value.toFixed(3).replace(".", ",")} ₽`;
  if (value < 1) return `${value.toFixed(2).replace(".", ",")} ₽`;
  return formatRub(value);
}

export function formatUsd(value: number): string {
  if (value === 0) return "$0";
  if (value < 0.01) return `$${value.toPrecision(2)}`;
  if (value < 1) return `$${value.toFixed(3).replace(/0+$/, "").replace(/\.$/, "")}`;
  return `$${value.toFixed(2)}`;
}

export function marginPct(costUsd: number, retailRub: number): number {
  const costRub = costUsd * USD_RUB;
  if (costRub <= 0) return 100;
  return Math.round(((retailRub - costRub) / retailRub) * 100);
}

export const PLANS = [
  {
    id: "basic",
    name: "Базовый",
    priceRub: 690,
    tokens: 250,
    hint: "Переписка, картинки, пара роликов",
  },
  {
    id: "optima",
    name: "Оптимум",
    priceRub: 1690,
    tokens: 700,
    hint: "Регулярный контент для соцсетей",
  },
  {
    id: "pro",
    name: "Продвинутый",
    priceRub: 2990,
    tokens: 1200,
    hint: "Видео и озвучка каждый день",
  },
  {
    id: "max",
    name: "Максимум",
    priceRub: 4990,
    tokens: 2000,
    hint: "Студия: Veo, Seedance, музыка, текст",
  },
] as const;
