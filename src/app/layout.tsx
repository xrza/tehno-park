import type { Metadata } from "next";
import { JetBrains_Mono, Onest } from "next/font/google";

import { CookieNotice } from "@/components/layout/CookieNotice";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { MotionProvider } from "@/components/motion/Reveal";
import { cn } from "@/lib/utils";

import "./globals.css";

const onest = Onest({
  subsets: ["latin", "cyrillic"],
  variable: "--font-onest",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500"],
  variable: "--font-jetbrains",
});

export const metadata: Metadata = {
  title: {
    default: "УК Технопарк — офисы, склады, производство и конференц-зал",
    template: "%s | УК Технопарк",
  },
  description:
    "Четырёхэтажный технопарк: аренда офисов, складов и производственных помещений, конференц-зал и сервисы для бизнеса.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" className={cn("h-full antialiased", onest.variable, jetbrains.variable)}>
      <body className="flex min-h-full flex-col">
        <MotionProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <CookieNotice />
        </MotionProvider>
      </body>
    </html>
  );
}
