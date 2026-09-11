import { PashaTable } from "@/components/pasha-table";
import { PASHA_USAGE } from "@/lib/pasha";

export default function PashaPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <p className="text-sm uppercase tracking-[0.2em] text-primary">Для Паши</p>
      <h1 className="mt-3 font-heading text-4xl">Один запрос — категория и себестоимость</h1>
      <p className="mt-3 max-w-3xl text-muted-foreground">
        По каждой нейронке: категория, что считается одним запросом и себестоимость этого запроса в рублях.
        У картинок и видео нажмите на строку целиком — таблица дополнится ценами по разрешению.
      </p>

      <dl className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Hint title="Текст" text={`1 запрос = ${PASHA_USAGE.textIn} вход + ${PASHA_USAGE.textOut} выход`} />
        <Hint title="Картинка" text="1 генерация = 1 запрос. Нажмите строку: 0.5K / 1K / 2K / 4K" />
        <Hint title="Видео" text={`${PASHA_USAGE.videoSeconds} секунд. Нажмите строку: 480p, 720p, 1080p, 4K, звук`} />
        <Hint title="Музыка" text="1,5 минуты или 1 готовый трек" />
      </dl>

      <div className="mt-8">
        <PashaTable />
      </div>
    </div>
  );
}

function Hint({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-2xl border border-border/70 bg-card px-4 py-3">
      <dt className="text-xs uppercase tracking-widest text-muted-foreground">{title}</dt>
      <dd className="mt-1 text-sm">{text}</dd>
    </div>
  );
}
