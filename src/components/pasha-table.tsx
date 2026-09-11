"use client";

import { Fragment, useMemo, useState } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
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
import { CAT_LABEL, pashaQuotes, type PashaCategory, type PashaQuote } from "@/lib/pasha";
import { formatRubPrecise } from "@/lib/pricing";
import { cn } from "@/lib/utils";

const PASHA_CATEGORIES = CATEGORIES.filter((item) => item.id !== "audio");

export function PashaTable() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<PashaCategory | "all">("all");
  const [open, setOpen] = useState<Set<string>>(() => new Set());
  const quotes = useMemo(() => pashaQuotes(), []);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return quotes.filter((row) => {
      if (category !== "all" && row.model.category !== category) return false;
      if (!q) return true;
      const hay = [
        row.model.name,
        row.model.analog,
        row.request,
        row.volume,
        ...row.options.flatMap((opt) => [opt.label, opt.volume]),
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [category, query, quotes]);

  function toggle(id: string) {
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function downloadCsv() {
    const header = [
      "Категория",
      "Новая нейронка",
      "Разрешение / формат",
      "Один запрос",
      "Длина / объём",
      "Себестоимость ₽",
    ];
    const body = quotes.flatMap((row) => {
      const parent = [
        CAT_LABEL[row.model.category],
        row.model.name,
        "",
        row.request,
        row.volume,
        row.costRub.toFixed(3),
      ];
      if (row.options.length === 0) return [parent];
      const children = row.options.map((opt) => [
        CAT_LABEL[row.model.category],
        row.model.name,
        opt.label,
        opt.request,
        opt.volume,
        opt.costRub.toFixed(3),
      ]);
      return [parent, ...children];
    });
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
          placeholder="Модель, разрешение или тип запроса"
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
                <TableHead className="w-8 pr-0" />
                <TableHead>Категория</TableHead>
                <TableHead>Новая нейронка</TableHead>
                <TableHead>Один запрос</TableHead>
                <TableHead>Длина</TableHead>
                <TableHead className="text-right">Себест. ₽</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <QuoteRows
                  key={row.model.id}
                  row={row}
                  expanded={open.has(row.model.id)}
                  onToggle={() => toggle(row.model.id)}
                />
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

function QuoteRows({
  row,
  expanded,
  onToggle,
}: {
  row: PashaQuote;
  expanded: boolean;
  onToggle: () => void;
}) {
  const expandable = row.options.length > 0;

  return (
    <Fragment>
      <TableRow
        onClick={expandable ? onToggle : undefined}
        className={cn(
          expanded && "border-b-0 bg-muted/30",
          expandable && "cursor-pointer",
        )}
      >
        <TableCell className="w-8 pr-0">
          {expandable ? (
            <button
              type="button"
              aria-expanded={expanded}
              aria-label={
                expanded
                  ? `Скрыть разрешения ${row.model.name}`
                  : `Показать разрешения ${row.model.name}`
              }
              className="flex size-7 items-center justify-center rounded-md text-muted-foreground"
            >
              <ChevronRight className={cn("size-4 transition-transform", expanded && "rotate-90")} />
            </button>
          ) : null}
        </TableCell>
        <TableCell className="text-muted-foreground">{CAT_LABEL[row.model.category]}</TableCell>
        <TableCell>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/catalog/${row.model.id}`}
              className="font-medium hover:text-primary"
              onClick={(event) => event.stopPropagation()}
            >
              {row.model.name}
            </Link>
            {expandable ? (
              <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">
                разрешения
              </span>
            ) : null}
          </div>
        </TableCell>
        <TableCell>{row.request}</TableCell>
        <TableCell className="max-w-[280px] whitespace-normal text-muted-foreground">
          {row.volume}
        </TableCell>
        <TableCell className="text-right tabular-nums">{formatRubPrecise(row.costRub)}</TableCell>
      </TableRow>
      {expanded
        ? row.options.map((opt, index) => (
            <TableRow
              key={`${row.model.id}-${opt.id}`}
              className={cn(
                "bg-muted/25 hover:bg-muted/40",
                index === row.options.length - 1 ? "border-b" : "border-b-0",
              )}
            >
              <TableCell className="w-8 pr-0" />
              <TableCell className="text-muted-foreground/70">
                <span className="sr-only">{CAT_LABEL[row.model.category]}</span>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2 pl-2 text-sm">
                  <span className="text-muted-foreground" aria-hidden>
                    ↳
                  </span>
                  <span className="font-medium">{opt.label}</span>
                </div>
              </TableCell>
              <TableCell className="text-muted-foreground">{opt.request}</TableCell>
              <TableCell className="max-w-[280px] whitespace-normal text-muted-foreground">
                {opt.volume}
              </TableCell>
              <TableCell className="text-right tabular-nums">{formatRubPrecise(opt.costRub)}</TableCell>
            </TableRow>
          ))
        : null}
    </Fragment>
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
