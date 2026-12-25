
import type { Metadata } from "next";
import "./globals.css";
import HomeButton from "@/components/HomeButton";

export const metadata: Metadata = {
  title: "REVIA | Advanced Skincare",
  description: "Science-led advanced skincare.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <HomeButton />
        {children}
      </body>
    </html>
  );
}
