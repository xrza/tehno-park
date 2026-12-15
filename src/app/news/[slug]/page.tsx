import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { Container } from "@/components/layout/Container";
import { FadeUp } from "@/components/motion/Reveal";
import { Eyebrow } from "@/components/sections/SectionHeader";
import { NewsCard } from "@/components/ui/NewsCard";
import { Photo } from "@/components/ui/Photo";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { formatDate } from "@/data/news";
import { getNewsBySlug, listNews } from "@/lib/repository";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/news/[slug]">): Promise<Metadata> {
  const item = getNewsBySlug((await params).slug, true);
  if (!item) return {};
  return { title: item.title, description: item.excerpt };
}

export default async function NewsArticlePage({ params }: PageProps<"/news/[slug]">) {
  const item = getNewsBySlug((await params).slug, true);
  if (!item) notFound();

  const more = listNews({ onlyPublished: true })
    .filter((other) => other.slug !== item.slug)
    .slice(0, 3);

  return (
    <>
      <article className="pt-28 md:pt-36">
        <Container className="max-w-4xl">
          <FadeUp>
            <Link href="/news" className="type-eyebrow inline-flex items-center gap-2 text-steel hover:text-foreground">
              <ArrowLeft className="size-4" /> Все новости
            </Link>
            <div className="mt-10">
              <Eyebrow>
                {item.category} · <time dateTime={item.date}>{formatDate(item.date)}</time>
              </Eyebrow>
            </div>
            <h1 className="type-h1 mt-6 text-balance">{item.title}</h1>
            <p className="type-lead mt-6 text-steel">{item.excerpt}</p>
          </FadeUp>
        </Container>
        <Container className="mt-12 max-w-6xl">
          <FadeUp delay={0.1}>
            <Photo src={item.image} alt={item.title} priority sizes="(min-width: 1200px) 1152px, 100vw" className="aspect-21/9 rounded-lg" />
          </FadeUp>
        </Container>
        <Container className="max-w-3xl py-12 md:py-16">
          <div className="grid gap-6 text-lg leading-relaxed text-foreground/85">
            {item.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <div className="mt-12 flex flex-col gap-4 border-t pt-8 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-steel">Следите за новостями в соцсетях</p>
            <SocialLinks />
          </div>
        </Container>
      </article>

      <section className="border-t bg-graphite py-16 md:py-24">
        <Container>
          <h2 className="type-h3">Другие новости</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {more.map((other) => (
              <NewsCard key={other.slug} item={other} />
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
