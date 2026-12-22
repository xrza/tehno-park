"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

import { ChatWidget } from "@/components/chat/ChatWidget";
import { CookieNotice } from "@/components/layout/CookieNotice";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";

export function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const hideChrome = pathname.startsWith("/admin") || pathname === "/login";

  if (hideChrome) {
    return <div className="flex min-h-full flex-1 flex-col">{children}</div>;
  }

  return (
    <>
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <CookieNotice />
      <ChatWidget />
    </>
  );
}
