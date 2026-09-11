import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-24 text-center">
      <p className="text-sm uppercase tracking-[0.2em] text-primary">404</p>
      <h1 className="mt-3 font-heading text-4xl">Такой нейронки нет</h1>
      <p className="mt-3 text-muted-foreground">
        Модель сняли или ссылка устарела. Актуальный список — в каталоге.
      </p>
      <Link href="/catalog" className={cn(buttonVariants(), "mt-8")}>
        В каталог
      </Link>
    </div>
  );
}
