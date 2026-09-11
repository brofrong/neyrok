import Link from "next/link";
import { MODELS } from "@/data/models";
import { PLANS, TOKEN_RUB, formatRub } from "@/lib/pricing";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function PlansPage() {
  const examples = [
    MODELS.find((m) => m.id === "flux-2-pro")!,
    MODELS.find((m) => m.id === "suno")!,
    MODELS.find((m) => m.id === "kling-3-0-std")!,
    MODELS.find((m) => m.id === "veo-3-1")!,
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <p className="text-sm uppercase tracking-[0.2em] text-primary">Тарифы</p>
      <h1 className="mt-3 font-heading text-4xl">Токены, не подписки на каждую нейронку</h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">
        Все модели открыты на любом тарифе. Разница только в пакете токенов. 1 токен = {TOKEN_RUB} ₽ —
        та же экономика, что у витрины Т2.
      </p>

      <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {PLANS.map((plan, index) => (
          <div
            key={plan.id}
            className={cn(
              "flex flex-col rounded-3xl border bg-card p-5",
              index === 2 ? "border-primary/70" : "border-border/70",
            )}
          >
            {index === 2 ? (
              <p className="text-xs uppercase tracking-widest text-primary">чаще берут</p>
            ) : (
              <p className="text-xs uppercase tracking-widest text-muted-foreground">пакет</p>
            )}
            <h2 className="mt-3 font-heading text-2xl">{plan.name}</h2>
            <p className="mt-4 font-heading text-4xl">{formatRub(plan.priceRub)}</p>
            <p className="mt-1 text-sm text-muted-foreground">{plan.tokens} токенов / мес</p>
            <p className="mt-4 text-sm text-muted-foreground">{plan.hint}</p>
            <ul className="mt-6 space-y-2 text-sm">
              {examples.map((model) => {
                const count = Math.floor(plan.tokens / model.typical.tokens);
                return (
                  <li key={model.id} className="flex justify-between gap-2">
                    <span className="text-muted-foreground">{model.name}</span>
                    <span>{count > 0 ? `${count} ×` : "—"}</span>
                  </li>
                );
              })}
            </ul>
            <Link href="/catalog" className={cn(buttonVariants(), "mt-6")}>
              Выбрать модель
            </Link>
          </div>
        ))}
      </div>

      <p className="mt-8 text-sm text-muted-foreground">
        Примеры: Flux 2 Pro — 2 токена за картинку, Suno — 5 токенов за трек, Kling 3.0 Standard —
        около 67 токенов за 5 секунд, Veo 3.1 — до 400+ токенов за 8 секунд с аудио.
      </p>
    </div>
  );
}
