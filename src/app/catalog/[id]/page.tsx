import Link from "next/link";
import { notFound } from "next/navigation";
import { QuoteCalculator } from "@/components/quote-calculator";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MODELS, getModel } from "@/data/models";
import { USD_RUB, formatRub, formatUsd, marginPct } from "@/lib/pricing";

export function generateStaticParams() {
  return MODELS.map((model) => ({ id: model.id }));
}

export default async function ModelPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const model = getModel(id);
  if (!model) notFound();

  const costRub = model.costUsd * USD_RUB;
  const margin = marginPct(model.costUsd, model.retailRub);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Link href="/catalog" className="text-sm text-muted-foreground hover:text-foreground">
        ← Каталог
      </Link>
      <div className="mt-6 grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline">{model.vendor}</Badge>
            <Badge variant="secondary">{model.tier}</Badge>
            {model.sunset ? <Badge variant="destructive">sunset</Badge> : null}
          </div>
          <h1 className="mt-4 font-heading text-4xl md:text-5xl">{model.name}</h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">{model.blurb}</p>

          <Card className="mt-8">
            <CardHeader>
              <CardTitle>Аналог из старого прайса</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="font-heading text-2xl">{model.analog}</p>
              <p className="text-sm leading-relaxed text-muted-foreground">{model.analogWhy}</p>
              {model.sunset ? (
                <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{model.sunset}</p>
              ) : null}
            </CardContent>
          </Card>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <MiniStat label="Себестоимость" value={formatUsd(model.costUsd)} hint={`≈ ${formatRub(costRub)} по 82 ₽/$`} />
            <MiniStat label="Цена клиенту" value={formatRub(model.retailRub)} hint={`за ${model.unitLabel}`} />
            <MiniStat label="Маржа" value={`${margin}%`} hint="после курса, до операционных" />
          </div>

          <p className="mt-6 text-sm text-muted-foreground">
            Источник:{" "}
            <a href={model.sourceUrl} className="text-primary underline-offset-4 hover:underline" target="_blank" rel="noreferrer">
              {model.source}
            </a>
          </p>
        </div>
        <QuoteCalculator model={model} />
      </div>
    </div>
  );
}

function MiniStat({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="rounded-2xl border border-border/70 bg-card p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 font-heading text-2xl">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}
