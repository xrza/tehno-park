import type { ReactNode } from "react";
import Link from "next/link";

import { Container } from "@/components/layout/Container";
import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import { Photo } from "@/components/ui/Photo";
import { Eyebrow } from "./SectionHeader";

type PageHeroProps = {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  image?: string;
  crumbs?: { label: string; href?: string }[];
  children?: ReactNode;
};

/** Шапка внутренней страницы: хлебные крошки, заголовок, лид и фото-полоса. */
export function PageHero({ eyebrow, title, description, image, crumbs = [], children }: PageHeroProps) {
  return (
    <section className="bg-blueprint relative overflow-hidden border-b pt-28 pb-14 md:pt-36 md:pb-20">
      {image ? (
        <div className="absolute inset-0 opacity-25">
          <Photo src={image} alt="" shade priority className="size-full" />
        </div>
      ) : null}
      <Container className="relative">
        <Stagger stagger={0.08}>
          <StaggerItem>
            <nav aria-label="Хлебные крошки" className="type-eyebrow flex flex-wrap gap-2 text-steel">
              <Link href="/" className="hover:text-foreground">
                Главная
              </Link>
              {crumbs.map((crumb) => (
                <span key={crumb.label} className="flex gap-2">
                  <span>/</span>
                  {crumb.href ? (
                    <Link href={crumb.href} className="hover:text-foreground">
                      {crumb.label}
                    </Link>
                  ) : (
                    <span className="text-foreground">{crumb.label}</span>
                  )}
                </span>
              ))}
            </nav>
          </StaggerItem>
          <StaggerItem className="mt-10">
            <Eyebrow>{eyebrow}</Eyebrow>
          </StaggerItem>
          <StaggerItem>
            <h1 className="type-h1 mt-6 max-w-[18ch] text-balance">{title}</h1>
          </StaggerItem>
          {description ? (
            <StaggerItem>
              <p className="type-lead mt-6 max-w-2xl text-pretty text-steel">{description}</p>
            </StaggerItem>
          ) : null}
          {children ? <StaggerItem className="mt-10">{children}</StaggerItem> : null}
        </Stagger>
      </Container>
    </section>
  );
}
