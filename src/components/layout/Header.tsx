"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, LogIn, Menu, Phone } from "lucide-react";

import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { navItems, site } from "@/data/site";
import { cn } from "@/lib/utils";

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color] duration-500 ease-soft",
        scrolled ? "border-border bg-graphite-deep/85 backdrop-blur-md" : "border-transparent bg-transparent",
      )}
    >
      <Container className="flex h-16 items-center justify-between gap-6 md:h-18">
        <Logo />

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Основная навигация">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={cn(
                "relative px-3 py-2 text-[0.9375rem] transition-colors duration-300",
                isActive(item.href) ? "text-foreground" : "text-steel hover:text-foreground",
              )}
            >
              {item.label}
              {isActive(item.href) ? <span className="absolute inset-x-3 -bottom-px h-0.5 bg-brand" /> : null}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <a
            href={site.phoneHref}
            className="hidden items-center gap-2 font-mono text-sm text-steel transition-colors hover:text-foreground xl:flex"
          >
            <Phone className="size-4 text-brand" />
            {site.phone}
          </a>
          <Button asChild variant="outline" size="lg" className="hidden sm:inline-flex">
            <Link href="/login">
              <LogIn data-icon="inline-start" className="size-4 text-steel" />
              Войти
            </Link>
          </Button>
          <Button asChild size="lg" className="hidden sm:inline-flex">
            <Link href="/contacts#form">
              Оставить заявку
              <ArrowUpRight data-icon="inline-end" />
            </Link>
          </Button>

          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon-lg" className="lg:hidden" aria-label="Открыть меню">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-full gap-0 border-border bg-graphite-deep p-0 shadow-none sm:max-w-md">
              <div className="flex h-16 items-center border-b px-4 sm:px-6">
                <SheetTitle asChild>
                  <span className="type-eyebrow text-steel">Меню</span>
                </SheetTitle>
              </div>
              <nav className="flex flex-col px-4 sm:px-6" aria-label="Мобильная навигация">
                {navItems.map((item, index) => (
                  <SheetClose asChild key={item.href}>
                    <Link
                      href={item.href}
                      className={cn(
                        "flex items-baseline gap-4 border-b py-5 text-2xl font-medium tracking-tight",
                        isActive(item.href) && "text-brand",
                      )}
                    >
                      <span className="type-eyebrow text-steel">0{index + 1}</span>
                      {item.label}
                    </Link>
                  </SheetClose>
                ))}
              </nav>
              <div className="mt-auto grid gap-5 p-4 sm:p-6">
                <a href={site.phoneHref} className="font-mono text-lg">
                  {site.phone}
                </a>
                <SocialLinks />
                <SheetClose asChild>
                  <Button asChild size="xl" variant="outline" className="w-full">
                    <Link href="/login">
                      <LogIn data-icon="inline-start" className="size-4" />
                      Войти в кабинет
                    </Link>
                  </Button>
                </SheetClose>
                <SheetClose asChild>
                  <Button asChild size="xl" className="w-full">
                    <Link href="/contacts#form">
                      Оставить заявку
                      <ArrowUpRight data-icon="inline-end" />
                    </Link>
                  </Button>
                </SheetClose>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </Container>
    </header>
  );
}

export function Logo() {
  return (
    <Link href="/" className="group flex items-center gap-3" aria-label="УК Технопарк — на главную">
      <span className="grid size-9 grid-cols-2 gap-0.5 p-1.5 ring-1 ring-line-strong" aria-hidden="true">
        <span className="bg-brand" />
        <span className="bg-steel/50" />
        <span className="bg-steel/50" />
        <span className="bg-steel/50" />
      </span>
      <span className="leading-none">
        <span className="block text-[0.6875rem] font-mono tracking-[0.2em] text-steel">УК</span>
        <span className="mt-1 block text-base font-semibold tracking-[0.08em] uppercase">Технопарк</span>
      </span>
    </Link>
  );
}
