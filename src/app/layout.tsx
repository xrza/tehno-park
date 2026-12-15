import type { Metadata } from "next";
import { JetBrains_Mono, Onest } from "next/font/google";

import { SiteChrome } from "@/components/layout/SiteChrome";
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
  metadataBase: new URL("https://tehnopark-saratov.ru"),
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
          <SiteChrome>{children}</SiteChrome>
        </MotionProvider>
      </body>
    </html>
  );
}
