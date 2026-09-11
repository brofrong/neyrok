"use client";

import { useMemo, useState } from "react";
import { ModelCard } from "@/components/model-card";
import { Input } from "@/components/ui/input";
import { CATEGORIES, MODELS } from "@/data/models";
import type { Category, Tier } from "@/data/types";
import { cn } from "@/lib/utils";

const TIERS: { id: Tier | "all"; label: string }[] = [
  { id: "all", label: "Все слоты" },
  { id: "budget", label: "Бюджет" },
  { id: "standard", label: "Стандарт" },
  { id: "pro", label: "Про" },
  { id: "flagship", label: "Флагман" },
];

export function CatalogBrowser({ initialCategory }: { initialCategory?: Category }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category | "all">(initialCategory ?? "all");
  const [tier, setTier] = useState<Tier | "all">("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MODELS.filter((model) => {
      if (category !== "all" && model.category !== category) return false;
      if (tier !== "all" && model.tier !== tier) return false;
      if (!q) return true;
      const hay = `${model.name} ${model.vendor} ${model.analog} ${model.blurb} ${model.tags.join(" ")}`.toLowerCase();
      return hay.includes(q);
    });
  }, [category, query, tier]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3">
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Найти модель, аналог или задачу — Kling, озвучка, DALL·E…"
          className="h-11 text-base"
        />
        <div className="flex flex-wrap gap-2">
          <Chip active={category === "all"} onClick={() => setCategory("all")}>
            Все
          </Chip>
          {CATEGORIES.map((item) => (
            <Chip
              key={item.id}
              active={category === item.id}
              onClick={() => setCategory(item.id)}
            >
              {item.title}
            </Chip>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {TIERS.map((item) => (
            <Chip key={item.id} active={tier === item.id} onClick={() => setTier(item.id)}>
              {item.label}
            </Chip>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border px-6 py-16 text-center">
          <p className="font-heading text-xl">Ничего не нашли</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Попробуйте другую категорию или название старой модели — каталог ищет и по аналогам.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((model) => (
            <ModelCard key={model.id} model={model} />
          ))}
        </div>
      )}
    </div>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-full px-3 py-1.5 text-sm transition-colors",
        active
          ? "bg-primary text-primary-foreground"
          : "bg-muted text-muted-foreground hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}
