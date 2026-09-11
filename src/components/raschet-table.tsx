"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CATEGORIES, MODELS } from "@/data/models";
import type { Category } from "@/data/types";
import { USD_RUB, formatRub, formatRubPrecise, formatUsd, marginPct, tokensFromRub } from "@/lib/pricing";
import { cn } from "@/lib/utils";

const CAT_LABEL: Record<Category, string> = {
  text: "Текст",
  image: "Картинки",
  video: "Видео",
  audio: "Голос",
  music: "Музыка",
};

export function RaschetTable() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category | "all">("all");

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MODELS.filter((model) => {
      if (category !== "all" && model.category !== category) return false;
      if (!q) return true;
      return `${model.name} ${model.analog} ${model.vendor}`.toLowerCase().includes(q);
    });
  }, [category, query]);

  function downloadCsv() {
    const header = [
      "Категория",
      "Было",
      "Стало",
      "Вендор",
      "Единица",
      "Себестоимость USD",
      "Себестоимость RUB",
      "Цена клиенту RUB",
      "Токены",
      "Маржа %",
      "Источник",
    ];
    const body = MODELS.map((model) => [
      CAT_LABEL[model.category],
      model.analog,
      model.name,
      model.vendor,
      model.unitLabel,
      String(model.costUsd),
      (model.costUsd * USD_RUB).toFixed(2),
      String(model.retailRub),
      String(tokensFromRub(model.retailRub)),
      String(marginPct(model.costUsd, model.retailRub)),
      model.source,
    ]);
    const csv = [header, ...body]
      .map((line) => line.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(","))
      .join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "neyrok-raschet-gptm-t2.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Фильтр по модели или старому названию"
          className="md:max-w-sm"
        />
        <div className="flex flex-wrap gap-2">
          <FilterChip active={category === "all"} onClick={() => setCategory("all")}>
            Все
          </FilterChip>
          {CATEGORIES.map((item) => (
            <FilterChip
              key={item.id}
              active={category === item.id}
              onClick={() => setCategory(item.id)}
            >
              {item.title}
            </FilterChip>
          ))}
        </div>
        <Button className="md:ml-auto" variant="outline" onClick={downloadCsv}>
          Скачать CSV
        </Button>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed px-6 py-16 text-center text-muted-foreground">
          В этой выборке пусто. Сбросьте фильтр или проверьте написание.
        </div>
      ) : (
        <div className="rounded-2xl border border-border/70 bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Категория</TableHead>
                <TableHead>Было</TableHead>
                <TableHead>Стало</TableHead>
                <TableHead>Ед.</TableHead>
                <TableHead className="text-right">Себест. $</TableHead>
                <TableHead className="text-right">Себест. ₽</TableHead>
                <TableHead className="text-right">Клиенту</TableHead>
                <TableHead className="text-right">Токены</TableHead>
                <TableHead className="text-right">Маржа</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((model) => {
                const costRub = model.costUsd * USD_RUB;
                const tokens = tokensFromRub(model.retailRub);
                const margin = marginPct(model.costUsd, model.retailRub);
                return (
                  <TableRow key={model.id}>
                    <TableCell className="text-muted-foreground">{CAT_LABEL[model.category]}</TableCell>
                    <TableCell className="max-w-[220px] text-muted-foreground">{model.analog}</TableCell>
                    <TableCell>
                      <Link href={`/catalog/${model.id}`} className="font-medium hover:text-primary">
                        {model.name}
                      </Link>
                    </TableCell>
                    <TableCell>{model.unitLabel}</TableCell>
                    <TableCell className="text-right tabular-nums">{formatUsd(model.costUsd)}</TableCell>
                    <TableCell className="text-right tabular-nums">{formatRubPrecise(costRub)}</TableCell>
                    <TableCell className="text-right tabular-nums text-primary">
                      {formatRub(model.retailRub)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{tokens}</TableCell>
                    <TableCell className="text-right tabular-nums">{margin}%</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

function FilterChip({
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
        "rounded-full px-3 py-1.5 text-sm",
        active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
      )}
    >
      {children}
    </button>
  );
}
