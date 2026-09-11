"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { quoteModel } from "@/data/models";
import type { Model } from "@/data/types";
import { PLANS, TOKEN_RUB, formatRub } from "@/lib/pricing";

export function QuoteCalculator({ model }: { model: Model }) {
  const billing = model.billing;
  const [variantId, setVariantId] = useState(() => {
    if (billing.kind === "per_second") {
      return (
        billing.variants.find((item) => /720p/.test(item.id) && !/silent/.test(item.id))?.id ??
        billing.variants.find((item) => /720p/.test(item.id))?.id ??
        billing.variants[0].id
      );
    }
    if (billing.kind === "per_item") {
      return billing.variants?.find((item) => item.id === "1k")?.id ?? billing.variants?.[0]?.id;
    }
    return undefined;
  });
  const [qty, setQty] = useState(() => {
    if (billing.kind === "per_second") return billing.durations[1] ?? billing.durations[0];
    if (billing.kind === "per_1k_tokens") return 1500;
    if (billing.kind === "per_1k_chars") return 1000;
    if (billing.kind === "per_minute") return 2;
    return 1;
  });

  const quote = useMemo(
    () => quoteModel(model, qty, variantId),
    [model, qty, variantId],
  );

  const planFits = PLANS.map((plan) => ({
    ...plan,
    count: Math.floor(plan.tokens / quote.tokens),
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Калькулятор генерации</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        {billing.kind === "per_second" ? (
          <>
            <Field label="Формат">
              <Select
                value={variantId}
                onValueChange={(value) => {
                  if (value) setVariantId(value);
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {billing.variants.map((variant) => (
                    <SelectItem key={variant.id} value={variant.id}>
                      {variant.label} · {variant.rubPerSec} ₽/сек
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label={`Длительность: ${qty} сек`}>
              <Slider
                min={billing.durations[0]}
                max={billing.durations[billing.durations.length - 1]}
                step={1}
                value={[qty]}
                onValueChange={(value) => setQty(Array.isArray(value) ? (value[0] ?? qty) : value)}
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {billing.durations.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setQty(d)}
                    className={`rounded-full px-2.5 py-1 text-xs ${
                      qty === d ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {d}с
                  </button>
                ))}
              </div>
            </Field>
          </>
        ) : null}

        {billing.kind === "per_1k_tokens" ? (
          <Field label={`Входные токены: ${qty}`}>
            <Slider min={200} max={8000} step={100} value={[qty]} onValueChange={(v) => setQty(Array.isArray(v) ? (v[0] ?? qty) : v)} />
            <p className="mt-2 text-xs text-muted-foreground">
              Ответ считаем как 55% от входа. Вход {billing.inputRub} ₽ / 1k, выход {billing.outputRub} ₽ / 1k.
            </p>
          </Field>
        ) : null}

        {billing.kind === "per_1k_chars" ? (
          <Field label={`Символы: ${qty}`}>
            <Slider min={200} max={8000} step={100} value={[qty]} onValueChange={(v) => setQty(Array.isArray(v) ? (v[0] ?? qty) : v)} />
          </Field>
        ) : null}

        {billing.kind === "per_minute" ? (
          <Field label={`Минуты: ${qty}`}>
            <Slider min={1} max={10} step={1} value={[qty]} onValueChange={(v) => setQty(Array.isArray(v) ? (v[0] ?? qty) : v)} />
          </Field>
        ) : null}

        {billing.kind === "per_item" && billing.variants && billing.variants.length > 1 ? (
          <Field label="Разрешение">
            <Select
              value={variantId}
              onValueChange={(value) => {
                if (value) setVariantId(value);
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {billing.variants.map((variant) => (
                  <SelectItem key={variant.id} value={variant.id}>
                    {variant.label}
                    {variant.detail ? ` · ${variant.detail}` : ""} · {variant.rub} ₽
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        ) : null}

        {billing.kind === "per_item" || billing.kind === "per_track" ? (
          <Field label="Количество">
            <Input
              type="number"
              min={1}
              max={50}
              value={qty}
              onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
            />
          </Field>
        ) : null}

        <div className="rounded-xl bg-muted/60 p-4">
          <p className="text-xs text-muted-foreground">{quote.label}</p>
          <div className="mt-2 flex items-end justify-between gap-3">
            <div>
              <p className="font-heading text-4xl text-primary">{quote.tokens}</p>
              <p className="text-sm text-muted-foreground">токенов витрины</p>
            </div>
            <div className="text-right">
              <p className="text-xl">{formatRub(quote.rub)}</p>
              <p className="text-xs text-muted-foreground">
                {TOKEN_RUB} ₽ за токен
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">Сколько влезет в тариф</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {planFits.map((plan) => (
              <div key={plan.id} className="flex items-center justify-between rounded-lg border border-border/70 px-3 py-2">
                <span className="text-sm">{plan.name}</span>
                {plan.count > 0 ? (
                  <Badge variant="secondary">{plan.count} шт.</Badge>
                ) : (
                  <Badge variant="outline">не влезает</Badge>
                )}
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">{label}</p>
      {children}
    </div>
  );
}
