import { RaschetTable } from "@/components/raschet-table";
import { PRICE_AS_OF, TOKEN_RUB, USD_RUB } from "@/lib/pricing";

export default function RaschetPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <p className="text-sm uppercase tracking-[0.2em] text-primary">Расчёт GPTM / Т2</p>
      <h1 className="mt-3 font-heading text-4xl">Новая таблица прайса</h1>
      <p className="mt-3 max-w-3xl text-muted-foreground">
        Исходный Excel с Mac в эту среду не попал, поэтому слоты собраны по логике старого расчёта:
        видео остаётся видео, озвучка — озвучкой, картинка — картинкой. Себестоимость — OpenRouter
        и официальные API на {PRICE_AS_OF}. Розница — российский агрегаторный ритейл (GPTunneL),
        а где его нет — курс {USD_RUB} ₽/$ и наценка 2–4×. Токен витрины = {TOKEN_RUB} ₽, как в
        тарифах Элюменты Т2 (690 ₽ / 250 токенов).
      </p>
      <div className="mt-8">
        <RaschetTable />
      </div>
    </div>
  );
}
