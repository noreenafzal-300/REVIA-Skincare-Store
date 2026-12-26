
import type { Metadata } from "next";
import { DM_Sans, Newsreader } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import BagProvider from "@/components/BagProvider";
import HomeButton from "@/components/HomeButton";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { getProducts } from "@/lib/products";
import { SITE_URL } from "@/lib/site-info";

const sans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans" });

const serif = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-newsreader",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "REVIA | Advanced Skincare",
    template: "%s | REVIA",
  },
  description:
    "Shop REVIA cleanser, serum, moisturizer and eye cream online. Cash on Delivery across Pakistan.",
  openGraph: {
    siteName: "REVIA",
    title: "REVIA | Advanced Skincare",
    description: "Skincare backed by science. Pure Care. Natural Radiance.",
    images: ["/images/revia-banner-1.webp"],
    type: "website",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const products = await getProducts();

  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${sans.variable} ${serif.variable}`}
    >
      <body>
        <BagProvider initialProducts={products}>
          <Suspense fallback={<div className="header-space" />}>
            <HomeButton />
            <SiteHeader />
          </Suspense>
          {children}
        </BagProvider>
        <Suspense fallback={null}>
          <SiteFooter />
        </Suspense>
      </body>
    </html>
  );
}
