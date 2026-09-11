import { MODELS } from "@/data/models";
import type { Category, Model } from "@/data/types";
import { USD_RUB } from "@/lib/pricing";

/** Typical one-shot request used to compare models on the Pasha tab. */
export const PASHA_USAGE = {
  textIn: 1500,
  textOut: 800,
  videoSeconds: 5,
  musicMinutes: 1.5,
} as const;

export type PashaCategory = Exclude<Category, "audio">;

export const CAT_LABEL: Record<PashaCategory, string> = {
  text: "Текст",
  image: "Картинки",
  video: "Видео",
  music: "Музыка",
};

export type PashaOption = {
  id: string;
  label: string;
  request: string;
  volume: string;
  costUsd: number;
  costRub: number;
};

export type PashaQuote = {
  model: Model & { category: PashaCategory };
  request: string;
  volume: string;
  costUsd: number;
  costRub: number;
  options: PashaOption[];
};

function videoVariant(model: Model) {
  const billing = model.billing;
  if (billing.kind !== "per_second") return null;
  const variants = billing.variants;
  return (
    variants.find((v) => /720p/.test(v.id) && !/4k|silent/.test(v.id)) ??
    variants.find((v) => /720p/.test(v.id)) ??
    variants.find((v) => v.id === "audio") ??
    variants[0]
  );
}

function toRub(costUsd: number) {
  return costUsd * USD_RUB;
}

export function pashaQuote(model: Model & { category: PashaCategory }): PashaQuote {
  const billing = model.billing;

  if (billing.kind === "per_1k_tokens") {
    const costUsd =
      (PASHA_USAGE.textIn / 1_000_000) * billing.inputUsdPerM +
      (PASHA_USAGE.textOut / 1_000_000) * billing.outputUsdPerM;
    return finish(model, {
      request: "1 текстовый запрос",
      volume: `${PASHA_USAGE.textIn} вх. + ${PASHA_USAGE.textOut} исход. · ${PASHA_USAGE.textIn + PASHA_USAGE.textOut} ток. модели`,
      costUsd,
    });
  }

  if (billing.kind === "per_second") {
    const variant = videoVariant(model)!;
    const seconds = PASHA_USAGE.videoSeconds;
    const options =
      billing.variants.length > 1
        ? billing.variants.map((item) => ({
            id: item.id,
            label: item.label,
            request: `видео ${seconds} сек`,
            volume: `${seconds} сек · ${item.label}`,
            costUsd: item.usdPerSec * seconds,
            costRub: toRub(item.usdPerSec * seconds),
          }))
        : [];
    return finish(model, {
      request: `видео ${seconds} сек`,
      volume: `${seconds} сек · ${variant.label}`,
      costUsd: variant.usdPerSec * seconds,
      options,
    });
  }

  if (billing.kind === "per_item" && model.category === "image") {
    const variants = billing.variants ?? [];
    const def = variants.find((item) => item.id === "1k") ?? variants[0];
    const costUsd = def?.usd ?? billing.usd;
    const options =
      variants.length > 1
        ? variants.map((item) => ({
            id: item.id,
            label: item.label,
            request: "1 картинка",
            volume: item.detail ? `${item.label} · ${item.detail}` : item.label,
            costUsd: item.usd,
            costRub: toRub(item.usd),
          }))
        : [];
    return finish(model, {
      request: "1 картинка",
      volume: def ? `${def.label}${def.detail ? ` · ${def.detail}` : ""}` : "1 генерация",
      costUsd,
      options,
    });
  }

  if (billing.kind === "per_track") {
    return finish(model, {
      request: "1 трек ≈ 1,5–2 мин",
      volume: "1 готовый трек с вокалом",
      costUsd: billing.usd,
    });
  }

  if (billing.kind === "per_minute" && model.category === "music") {
    const minutes = PASHA_USAGE.musicMinutes;
    return finish(model, {
      request: "музыка 1,5 мин",
      volume: "1,5 мин генерации",
      costUsd: billing.usd * minutes,
    });
  }

  return finish(model, {
    request: "1 генерация",
    volume: billing.kind === "per_item" ? billing.itemLabel : "1 запрос",
    costUsd: model.costUsd,
  });
}

function finish(
  model: Model & { category: PashaCategory },
  part: {
    request: string;
    volume: string;
    costUsd: number;
    options?: PashaOption[];
  },
): PashaQuote {
  return {
    model,
    request: part.request,
    volume: part.volume,
    costUsd: part.costUsd,
    costRub: toRub(part.costUsd),
    options: part.options ?? [],
  };
}

export function pashaQuotes(): PashaQuote[] {
  return MODELS.filter(
    (model): model is Model & { category: PashaCategory } =>
      model.category !== "audio" && model.id !== "suno",
  ).map(pashaQuote);
}
