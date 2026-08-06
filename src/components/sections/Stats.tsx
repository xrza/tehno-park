import { Container } from "@/components/layout/Container";
import { stats } from "@/data/home";

export function Stats() {
  return (
    <section id="about" className="bg-warm-white py-20">
      <Container className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-red">О технопарке</p>
          <h2 className="mt-4 text-4xl font-semibold leading-tight text-graphite md:text-6xl">
            Управляемая среда для компаний, которым важны скорость запуска и надежная инфраструктура.
          </h2>
          <p className="mt-6 text-lg leading-8 text-muted-text">
            Мы объединяем производственные, офисные, складские и деловые пространства в одном промышленном контуре. Резидент получает не просто помещение, а понятную эксплуатацию, доступ к сервисам и деловую экосистему.
          </p>
        </div>

        <div className="grid gap-px overflow-hidden rounded-lg border border-border-soft bg-border-soft sm:grid-cols-2">
          {stats.map((item) => (
            <div key={item.label} className="bg-white p-7 transition-colors hover:bg-warm-white lg:p-9">
              <p className="text-5xl font-semibold leading-none text-graphite md:text-6xl">
                {item.value}
                {item.suffix ? <span className="ml-2 text-2xl text-brand-red">{item.suffix}</span> : null}
              </p>
              <p className="mt-5 text-sm leading-6 text-muted-text">{item.label}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
