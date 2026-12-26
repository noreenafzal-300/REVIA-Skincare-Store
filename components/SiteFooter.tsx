"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SHOW_DEMO_NOTICE, SOCIAL_LINKS } from "@/lib/site-info";

const SOCIAL_ICONS = [
  {
    key: "instagram",
    label: "Instagram",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="1.7"/>
        <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.7"/>
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor"/>
      </svg>
    ),
  },
  {
    key: "facebook",
    label: "Facebook",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M14 21v-8h3l.5-4H14V7c0-1.2.4-2 2-2h2V1.5c-.8-.1-1.8-.2-3-.2-3 0-5 1.8-5 5.2V9H7v4h3v8z" fill="currentColor"/>
      </svg>
    ),
  },
  {
    key: "pinterest",
    label: "Pinterest",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 2a10 10 0 0 0-3.6 19.3c0-.8 0-1.8.2-2.7l1.3-5.5s-.3-.6-.3-1.5c0-1.4.8-2.5 1.9-2.5.9 0 1.3.7 1.3 1.5 0 .9-.6 2.2-.9 3.5-.3 1 .5 1.8 1.5 1.8 1.8 0 3.1-2.3 3.1-5.1 0-2.1-1.4-3.7-4-3.7-2.9 0-4.7 2.2-4.7 4.6 0 .8.2 1.4.6 1.9.2.2.2.3.1.6l-.2.8c-.1.3-.3.4-.6.3-1.3-.5-1.9-1.9-1.9-3.5 0-2.6 2.2-5.8 6.7-5.8 3.6 0 6 2.6 6 5.4 0 3.7-2 6.5-5 6.5-1 0-2-.6-2.4-1.2l-.7 2.8c-.2 1-.8 1.9-1.2 2.7A10 10 0 1 0 12 2" fill="currentColor"/>
      </svg>
    ),
  },
  {
    key: "youtube",
    label: "YouTube",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M23 7a3 3 0 0 0-2.1-2.1C19 4.4 12 4.4 12 4.4s-7 0-8.9.5A3 3 0 0 0 1 7a31 31 0 0 0-.5 5 31 31 0 0 0 .5 5 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5A3 3 0 0 0 23 17a31 31 0 0 0 .5-5 31 31 0 0 0-.5-5ZM9.8 15.5v-7l6 3.5z" fill="currentColor"/>
      </svg>
    ),
  },
] as const;

export default function SiteFooter() {
  const pathname = usePathname();

  if (pathname.startsWith("/admin")) {
    return null;
  }

  // Only the profiles added in lib/site-info.ts are shown.
  const socialIcons = SOCIAL_ICONS.filter(({ key }) => SOCIAL_LINKS[key]);

  return (
    <footer className="revia-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <h2>REVIA</h2>
          <p>Pure Care. Natural Radiance.</p>
        </div>

        <nav className="footer-links" aria-label="Footer navigation">
          <Link href="/">Home</Link>
          <Link href="/#shop">Shop</Link>
          <Link href="/#about">About</Link>
          <Link href="/contact">Contact</Link>
        </nav>

        {socialIcons.length > 0 && (
          <div className="footer-social">
            {socialIcons.map(({ key, label, icon }) => (
              <a
                key={key}
                href={SOCIAL_LINKS[key]}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
              >
                {icon}
              </a>
            ))}
          </div>
        )}
      </div>

      <div className="footer-bottom">
        <p>
          © 2026 REVIA Skincare. All rights reserved.
          {SHOW_DEMO_NOTICE && " Portfolio project."}
        </p>
        <p className="mt-2! flex justify-center gap-5">
          <Link href="/delivery">Delivery</Link>
          <Link href="/returns">Returns</Link>
          <Link href="/privacy">Privacy</Link>
        </p>
      </div>
    </footer>
  );
}
