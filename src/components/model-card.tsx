import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import type { Model } from "@/data/types";
import { formatRub } from "@/lib/pricing";
import { cn } from "@/lib/utils";

const TIER_LABEL: Record<Model["tier"], string> = {
  budget: "бюджет",
  standard: "стандарт",
  pro: "про",
  flagship: "флагман",
};

const CATEGORY_LABEL: Record<Model["category"], string> = {
  text: "текст",
  image: "картинка",
  video: "видео",
  audio: "голос",
  music: "музыка",
};

export function ModelCard({ model }: { model: Model }) {
  return (
    <Link href={`/catalog/${model.id}`} className="block h-full">
      <Card className="h-full transition-colors hover:ring-primary/40">
        <CardHeader>
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant="outline">{CATEGORY_LABEL[model.category]}</Badge>
            <Badge variant="secondary">{TIER_LABEL[model.tier]}</Badge>
            {model.sunset ? <Badge variant="destructive">sunset</Badge> : null}
          </div>
          <CardTitle className="mt-2 text-lg">{model.name}</CardTitle>
          <CardDescription>{model.vendor}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-1 flex-col gap-3">
          <p className="text-sm leading-relaxed text-muted-foreground">{model.blurb}</p>
          <p className="text-xs text-muted-foreground">
            Было: <span className="text-foreground">{model.analog}</span>
          </p>
        </CardContent>
        <CardFooter className="justify-between">
          <div>
            <p className="font-heading text-2xl text-primary">{model.typical.tokens}</p>
            <p className="text-xs text-muted-foreground">токенов · {model.typical.label}</p>
          </div>
          <div className={cn("text-right")}>
            <p className="text-sm">{formatRub(model.retailRub)}</p>
            <p className="text-xs text-muted-foreground">за {model.unitLabel}</p>
          </div>
        </CardFooter>
      </Card>
    </Link>
  );
}
