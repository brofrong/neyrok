import { MODELS } from "@/data/models";
import type { Model } from "@/data/types";
import { USD_RUB } from "@/lib/pricing";

/** Typical one-shot request used to compare models on the Pasha tab. */
export const PASHA_USAGE = {
  textIn: 1500,
  textOut: 800,
  videoSeconds: 5,
  sttSeconds: 30,
  ttsChars: 400,
  musicMinutes: 1.5,
} as const;

export const CAT_LABEL = {
  text: "Текст",
  image: "Картинки",
  video: "Видео",
  audio: "Голос",
  music: "Музыка",
} as const;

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

export type PashaQuote = {
  model: Model;
  request: string;
  volume: string;
  costUsd: number;
  costRub: number;
};

export function pashaQuote(model: Model): PashaQuote {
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
    return finish(model, {
      request: `видео ${seconds} сек`,
      volume: `${seconds} сек · ${variant.label}`,
      costUsd: variant.usdPerSec * seconds,
    });
  }

  if (billing.kind === "per_item" && model.category === "image") {
    return finish(model, {
      request: "1 картинка",
      volume: "1 генерация",
      costUsd: billing.usd,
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

  if (billing.kind === "per_minute") {
    const minutes = PASHA_USAGE.sttSeconds / 60;
    return finish(model, {
      request: `распознать ${PASHA_USAGE.sttSeconds} сек`,
      volume: `${PASHA_USAGE.sttSeconds} сек речи`,
      costUsd: billing.usd * minutes,
    });
  }

  if (billing.kind === "per_1k_chars") {
    const chars = PASHA_USAGE.ttsChars;
    return finish(model, {
      request: `озвучка ${PASHA_USAGE.sttSeconds} сек`,
      volume: `${chars} знаков ≈ ${PASHA_USAGE.sttSeconds} сек речи`,
      costUsd: (chars / 1000) * billing.usd,
    });
  }

  return finish(model, {
    request: model.id === "gpt-audio-mini" ? "голосовой ответ ~30 сек" : "1 генерация",
    volume: billing.kind === "per_item" ? billing.itemLabel : "1 запрос",
    costUsd: model.costUsd,
  });
}

function finish(
  model: Model,
  part: { request: string; volume: string; costUsd: number },
): PashaQuote {
  return {
    model,
    request: part.request,
    volume: part.volume,
    costUsd: part.costUsd,
    costRub: part.costUsd * USD_RUB,
  };
}

export function pashaQuotes(): PashaQuote[] {
  return MODELS.map(pashaQuote);
}
