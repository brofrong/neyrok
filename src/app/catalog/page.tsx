import { CatalogBrowser } from "@/components/catalog-browser";
import { Suspense } from "react";

export default function CatalogPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <p className="text-sm uppercase tracking-[0.2em] text-primary">Каталог</p>
      <h1 className="mt-3 font-heading text-4xl">Актуальные нейронки</h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">
        Каждая модель стоит в ценовом слоте своего предшественника из расчёта GPTM / Т2.
        Цена показана в токенах витрины: 1 токен = 2,5 ₽.
      </p>
      <div className="mt-8">
        <Suspense fallback={<p className="text-sm text-muted-foreground">Загружаем каталог…</p>}>
          <CatalogBrowser />
        </Suspense>
      </div>
    </div>
  );
}
