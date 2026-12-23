import type { Metadata } from "next";
import { Literata, Manrope } from "next/font/google";
import { BrandBar } from "@/components/BrandBar";
import { GreetingBanner } from "@/components/GreetingBanner";
import { SiteFooter } from "@/components/SiteFooter";
import { config } from "@/config";
import { siteUrl } from "@/lib/paths";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin", "cyrillic"],
});

const literata = Literata({
  variable: "--font-literata",
  subsets: ["latin", "cyrillic"],
});

const logoUrl = `${siteUrl()}/assets/ratio-logo.jpg`;

export const metadata: Metadata = {
  title: {
    default: `${config.brandName} — рацион на неделю под ваш бюджет`,
    template: `%s · ${config.brandName}`,
  },
  description: config.tagline,
  applicationName: config.brandName,
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  openGraph: {
    title: config.brandName,
    description: config.tagline,
    locale: "ru_RU",
    type: "website",
    siteName: config.brandName,
    images: [{ url: logoUrl, width: 1024, height: 1024, alt: config.brandName }],
  },
  twitter: {
    card: "summary",
    title: config.brandName,
    description: config.tagline,
    images: [logoUrl],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ru" data-scroll-behavior="smooth" className={`${manrope.variable} ${literata.variable} h-full antialiased`}>
      <body className="min-h-full">
        <BrandBar />
        <GreetingBanner />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
