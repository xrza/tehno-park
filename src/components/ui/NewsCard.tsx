import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Photo } from "@/components/ui/Photo";
import { formatDate, type NewsItem } from "@/data/news";
import { cn } from "@/lib/utils";

export function NewsCard({ item, featured = false }: { item: NewsItem; featured?: boolean }) {
  return (
    <Link
      href={`/news/${item.slug}`}
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-lg border bg-graphite transition-colors duration-300 hover:border-brand/60",
        featured && "lg:flex-row",
      )}
    >
      <Photo
        src={item.image}
        alt={item.title}
        sizes={featured ? "(min-width: 1024px) 60vw, 100vw" : "(min-width: 1024px) 33vw, 100vw"}
        zoomOnHover
        className={cn("aspect-16/10", featured && "lg:aspect-auto lg:min-h-[420px] lg:w-3/5")}
      />
      <div className={cn("flex flex-1 flex-col p-5 md:p-6", featured && "lg:p-10")}>
        <p className="type-eyebrow flex items-center gap-3 text-steel">
          <span className="text-brand">{item.category}</span>
          <span className="h-px w-4 bg-line-strong" />
          <time dateTime={item.date}>{formatDate(item.date)}</time>
        </p>
        <h3 className={cn("type-h3 mt-4 text-balance", featured && "lg:text-[2rem] lg:leading-tight")}>{item.title}</h3>
        <p className="mt-3 text-sm leading-relaxed text-steel">{item.excerpt}</p>
        <span className="mt-auto inline-flex items-center gap-2 pt-8 text-sm font-medium">
          Читать
          <ArrowRight className="size-4 text-brand transition-transform duration-300 group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}
