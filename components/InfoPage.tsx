"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const PAGES = [
  { href: "/contact", label: "Contact" },
  { href: "/delivery", label: "Delivery" },
  { href: "/returns", label: "Returns" },
  { href: "/privacy", label: "Privacy" },
];

export default function InfoPage({
  title,
  lead,
  children,
}: {
  title: string;
  lead: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <main className="info-page">
      <header className="page-banner">
        <h1>{title}</h1>
        <p>{lead}</p>
      </header>

      <div className="info-layout">
        <nav aria-label="Help pages">
          {PAGES.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={pathname === href ? "page" : undefined}
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="info-content">{children}</div>
      </div>
    </main>
  );
}
