import type { Metadata } from "next";
import { Literata, Manrope } from "next/font/google";
import { BrandBar } from "@/components/BrandBar";
import { SiteFooter } from "@/components/SiteFooter";
import { config } from "@/config";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin", "cyrillic"],
});

const literata = Literata({
  variable: "--font-literata",
  subsets: ["latin", "cyrillic"],
});

export const metadata: Metadata = {
  title: config.brandName,
  description: config.tagline,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ru" data-scroll-behavior="smooth" className={`${manrope.variable} ${literata.variable} h-full antialiased`}>
      <body className="min-h-full">
        <BrandBar />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
