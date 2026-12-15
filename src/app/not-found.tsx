import Link from "next/link";

import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <section className="bg-blueprint flex min-h-[80svh] items-center pt-28">
      <Container>
        <p className="type-eyebrow text-brand">Ошибка 404</p>
        <h1 className="type-display mt-6">Помещение не найдено</h1>
        <p className="type-lead mt-6 max-w-lg text-steel">
          Возможно, страница переехала на другой этаж. Вернитесь на главную или загляните в каталог.
        </p>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Button asChild size="xl">
            <Link href="/">На главную</Link>
          </Button>
          <Button asChild size="xl" variant="outline">
            <Link href="/spaces">Каталог помещений</Link>
          </Button>
        </div>
      </Container>
    </section>
  );
}
