"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

// The homepage has its own header with the bag drawer.
export default function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  if (pathname === "/" || pathname.startsWith("/admin")) {
    return null;
  }

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <div className="announcement">
        ADVANCED SKINCARE FOR HEALTHIER-LOOKING SKIN
      </div>

      <header className="site-header">
        <Link href="/" className="brand" onClick={closeMenu}>
          <Image
            src="/images/revia-logo.webp"
            alt="REVIA Skincare"
            width={150}
            height={110}
            className="logo-image"
          />
        </Link>

        <button
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
          type="button"
        >
          {menuOpen ? "✕" : "☰"}
        </button>

        <nav
          className={`main-nav ${menuOpen ? "is-open" : ""}`}
          aria-label="Main navigation"
        >
          <Link href="/" onClick={closeMenu}>Home</Link>
          <Link href="/#shop" onClick={closeMenu}>Shop</Link>
          <Link href="/#about" onClick={closeMenu}>About</Link>
          <Link href="/contact" onClick={closeMenu}>Contact</Link>
        </nav>

        <div className="header-actions">
          <Link href="/cart" className="bag-button" onClick={closeMenu}>
            Bag
          </Link>
        </div>
      </header>
    </>
  );
}
