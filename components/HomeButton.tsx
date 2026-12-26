"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// The bar at the top of the administration pages.
export default function HomeButton() {
  const pathname = usePathname();

  if (!pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <div className="admin-bar">
      <strong>
        REVIA <span>Administration</span>
      </strong>
      <Link href="/">View shop</Link>
    </div>
  );
}
