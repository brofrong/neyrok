import Link from "next/link";
import { ArrowRight, Clapperboard, ImageIcon, Mic, Music, Sparkles } from "lucide-react";
import { ModelCard } from "@/components/model-card";
import { buttonVariants } from "@/components/ui/button";
import { CATEGORIES, MODELS } from "@/data/models";
import { PLANS, PRICE_AS_OF, TOKEN_RUB, formatRub } from "@/lib/pricing";
import { cn } from "@/lib/utils";

const ICONS = {
  text: Sparkles,
  image: ImageIcon,
  video: Clapperboard,
  audio: Mic,
  music: Music,
};

const HIGHLIGHTS = [
  "seedance-2-0-mini",
  "veo-3-1-lite",
  "suno",
  "flux-2-pro",
  "gpt-5-4",
  "eleven-v3",
];

export default function HomePage() {
  const featured = HIGHLIGHTS.map((id) => MODELS.find((m) => m.id === id)).filter(Boolean);

  return (
    <div>
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 grain opacity-[0.07]" />
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-[1.2fr_0.8fr] md:py-20">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-primary">Прайс {PRICE_AS_OF}</p>
            <h1 className="mt-4 max-w-xl font-heading text-4xl leading-[1.05] md:text-6xl">
              Нейросети в тех же ценовых слотах, что и раньше.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg">
              Старый расчёт GPTM / Т2 держал видео, голос, картинки и чаты в понятных корзинах.
              Мы подобрали актуальные модели: Seedance и Veo 3.1 вместо Kling и Veo 2,
              Flux 2 и Nano Banana вместо старых картинок, Suno и MiniMax — музыка.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/catalog" className={cn(buttonVariants({ size: "lg" }))}>
                Смотреть каталог
                <ArrowRight />
              </Link>
              <Link href="/raschet" className={cn(buttonVariants({ size: "lg", variant: "outline" }))}>
                Открыть таблицу расчёта
              </Link>
            </div>
            <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-border/60 pt-6">
              <Stat value={`${MODELS.length}`} label="моделей" />
              <Stat value={`${TOKEN_RUB} ₽`} label="за токен" />
              <Stat value="82 ₽" label="курс доллара" />
            </dl>
          </div>
          <div className="rounded-3xl border border-border/70 bg-card/80 p-5 shadow-[0_20px_80px_-40px_oklch(0.7_0.12_75)]">
            <p className="text-sm text-muted-foreground">Тарифы как у витрины Т2</p>
            <ul className="mt-4 space-y-3">
              {PLANS.map((plan) => (
                <li key={plan.id} className="flex items-center justify-between rounded-2xl bg-muted/50 px-4 py-3">
                  <div>
                    <p className="font-medium">{plan.name}</p>
                    <p className="text-xs text-muted-foreground">{plan.hint}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-heading text-lg">{formatRub(plan.priceRub)}</p>
                    <p className="text-xs text-muted-foreground">{plan.tokens} ток.</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-8">
        <h2 className="font-heading text-2xl md:text-3xl">Категории как в старом файле</h2>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Видеонейронка остаётся видеонейронкой, аудио — аудио. Меняется поколение, не корзина цены.
        </p>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {CATEGORIES.map((cat) => {
            const Icon = ICONS[cat.id];
            const count = MODELS.filter((m) => m.category === cat.id).length;
            return (
              <Link
                key={cat.id}
                href={`/catalog?cat=${cat.id}`}
                className="rounded-2xl border border-border/70 bg-card p-4 transition-colors hover:border-primary/50"
              >
                <Icon className="mb-4 size-5 text-primary" />
                <p className="font-heading text-lg">{cat.title}</p>
                <p className="mt-1 text-sm text-muted-foreground">{cat.lead}</p>
                <p className="mt-3 text-xs text-muted-foreground">было: {cat.analog}</p>
                <p className="mt-4 text-sm text-primary">{count} моделей</p>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-heading text-2xl md:text-3xl">Что ставят вместо старых хитов</h2>
            <p className="mt-2 text-muted-foreground">Шесть моделей, которые закрывают основной спрос витрины.</p>
          </div>
          <Link href="/catalog" className={cn(buttonVariants({ variant: "ghost" }), "hidden sm:inline-flex")}>
            Весь каталог
          </Link>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {featured.map((model) => (
            <ModelCard key={model!.id} model={model!} />
          ))}
        </div>
      </section>
    </div>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="font-heading text-xl">{value}</dd>
    </div>
  );
}
