"use client";

import { Menu, ShoppingBag } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import BagDrawer from "@/components/BagDrawer";
import { useShop } from "@/components/BagProvider";
import Sheet from "@/components/ui/sheet";
import { useHydrated } from "@/lib/bag";
import { FREE_DELIVERY_FROM } from "@/lib/delivery";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/#shop", label: "Shop" },
  { href: "/#about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export default function SiteHeader() {
  const pathname = usePathname();
  const shop = useShop();
  const count = useHydrated() ? shop.count : 0;
  const [menuOpen, setMenuOpen] = useState(false);

  // The administration pages have their own bar.
  if (pathname.startsWith("/admin")) {
    return null;
  }

  // The bag and checkout pages already show the bag.
  const showsBag = pathname === "/cart" || pathname === "/checkout";
  const bagLabel = `Shopping bag, ${count} ${count === 1 ? "item" : "items"}`;
  const bagContent = (
    <>
      <ShoppingBag size={22} strokeWidth={1.4} aria-hidden="true" />
      <span className="bag-count">{count}</span>
    </>
  );

  return (
    <>
      <p className="announcement">
        Free delivery on orders from PKR{" "}
        {FREE_DELIVERY_FROM.toLocaleString("en-PK")}
      </p>

      <header className="site-header">
        <button
          className="menu-toggle icon-button"
          onClick={() => setMenuOpen(true)}
          aria-label="Open menu"
          aria-expanded={menuOpen}
          type="button"
        >
          <Menu size={24} strokeWidth={1.4} aria-hidden="true" />
        </button>

        <nav className="main-nav" aria-label="Main navigation">
          {LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={pathname === href ? "page" : undefined}
            >
              {label}
            </Link>
          ))}
        </nav>

        <Link href="/" className="brand" aria-label="REVIA Skincare homepage">
          <Image
            src="/images/revia-logo.webp"
            alt=""
            width={240}
            height={240}
            loading="eager"
            className="logo-image"
          />
        </Link>

        <div className="header-actions">
          {showsBag ? (
            <Link href="/cart" className="bag-button" aria-label={bagLabel}>
              {bagContent}
            </Link>
          ) : (
            <button
              type="button"
              className="bag-button"
              onClick={() => shop.setIsOpen(true)}
              aria-label={bagLabel}
            >
              {bagContent}
            </button>
          )}
        </div>
      </header>

      <Sheet
        open={menuOpen}
        onOpenChange={setMenuOpen}
        title="Menu"
        side="left"
        className="mobile-menu"
      >
        <nav aria-label="Mobile navigation">
          {[
            ...LINKS,
            { href: "/delivery", label: "Delivery" },
            { href: "/returns", label: "Returns" },
          ].map(({ href, label }) => (
            <Link key={href} href={href} onClick={() => setMenuOpen(false)}>
              {label}
            </Link>
          ))}
        </nav>
      </Sheet>

      <BagDrawer />
    </>
  );
}
