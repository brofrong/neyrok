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
import { CATEGORIES } from "@/data/models";
import { CAT_LABEL, pashaQuotes, type PashaCategory } from "@/lib/pasha";
import { formatRubPrecise } from "@/lib/pricing";
import { cn } from "@/lib/utils";

const PASHA_CATEGORIES = CATEGORIES.filter((item) => item.id !== "audio");

export function PashaTable() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<PashaCategory | "all">("all");
  const quotes = useMemo(() => pashaQuotes(), []);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return quotes.filter((row) => {
      if (category !== "all" && row.model.category !== category) return false;
      if (!q) return true;
      return `${row.model.name} ${row.model.analog} ${row.request}`.toLowerCase().includes(q);
    });
  }, [category, query, quotes]);

  function downloadCsv() {
    const header = [
      "Категория",
      "Новая нейронка",
      "Один запрос",
      "Длина / объём",
      "Себестоимость ₽",
    ];
    const body = quotes.map((row) => [
      CAT_LABEL[row.model.category],
      row.model.name,
      row.request,
      row.volume,
      row.costRub.toFixed(3),
    ]);
    const csv = [header, ...body]
      .map((line) => line.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(","))
      .join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "neyrok-pasha.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Модель или тип запроса"
          className="md:max-w-sm"
        />
        <div className="flex flex-wrap gap-2">
          <Chip active={category === "all"} onClick={() => setCategory("all")}>
            Все
          </Chip>
          {PASHA_CATEGORIES.map((item) => (
            <Chip
              key={item.id}
              active={category === item.id}
              onClick={() => setCategory(item.id as PashaCategory)}
            >
              {item.title}
            </Chip>
          ))}
        </div>
        <Button className="md:ml-auto" variant="outline" onClick={downloadCsv}>
          Скачать CSV
        </Button>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed px-6 py-16 text-center text-muted-foreground">
          В этой выборке пусто. Сбросьте фильтр.
        </div>
      ) : (
        <div className="rounded-2xl border border-border/70 bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Категория</TableHead>
                <TableHead>Новая нейронка</TableHead>
                <TableHead>Один запрос</TableHead>
                <TableHead>Длина</TableHead>
                <TableHead className="text-right">Себест. ₽</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.model.id}>
                  <TableCell className="text-muted-foreground">
                    {CAT_LABEL[row.model.category]}
                  </TableCell>
                  <TableCell>
                    <Link href={`/catalog/${row.model.id}`} className="font-medium hover:text-primary">
                      {row.model.name}
                    </Link>
                  </TableCell>
                  <TableCell>{row.request}</TableCell>
                  <TableCell className="max-w-[280px] whitespace-normal text-muted-foreground">
                    {row.volume}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{formatRubPrecise(row.costRub)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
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
        "rounded-full px-3 py-1.5 text-sm",
        active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
      )}
    >
      {children}
    </button>
  );
}
