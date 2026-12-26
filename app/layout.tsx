
import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";
import HomeButton from "@/components/HomeButton";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { SITE_URL } from "@/lib/site-info";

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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <Suspense fallback={null}>
          <HomeButton />
          <SiteHeader />
        </Suspense>
        {children}
        <Suspense fallback={null}>
          <SiteFooter />
        </Suspense>
      </body>
    </html>
  );
}
