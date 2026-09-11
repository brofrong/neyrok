export type Category = "text" | "image" | "video" | "audio" | "music";
export type Tier = "budget" | "standard" | "pro" | "flagship";

export type Billing =
  | {
      kind: "per_1k_tokens";
      inputUsdPerM: number;
      outputUsdPerM: number;
      inputRub: number;
      outputRub: number;
    }
  | {
      kind: "per_second";
      variants: { id: string; label: string; usdPerSec: number; rubPerSec: number }[];
      durations: number[];
    }
  | {
      kind: "per_item";
      usd: number;
      rub: number;
      itemLabel: string;
      /** Resolution / quality ladder. Default row uses `usd` / `rub`. */
      variants?: { id: string; label: string; usd: number; rub: number; detail?: string }[];
    }
  | {
      kind: "per_1k_chars";
      usd: number;
      rub: number;
    }
  | {
      kind: "per_minute";
      usd: number;
      rub: number;
      itemLabel: string;
    }
  | {
      kind: "per_track";
      usd: number;
      rub: number;
    };

export type Model = {
  id: string;
  name: string;
  vendor: string;
  category: Category;
  analog: string;
  analogWhy: string;
  blurb: string;
  unitLabel: string;
  billing: Billing;
  typical: { label: string; rub: number; tokens: number };
  costUsd: number;
  retailRub: number;
  source: string;
  sourceUrl: string;
  tier: Tier;
  tags: string[];
  sunset?: string;
};
