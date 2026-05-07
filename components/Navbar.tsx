"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { SITE_NAME } from "@/lib/seo/siteConfig";

const links = [
  { href: "/", label: "Trang chủ" },
  { href: "/can-ho", label: "Căn hộ" },
  { href: "/dich-vu", label: "Dịch vụ" },
  { href: "/ve-chung-toi", label: "Về chúng tôi" },
  { href: "/lien-he", label: "Liên hệ" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname?.startsWith(href);

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link href="/" className="navbar-logo" onClick={() => setOpen(false)}>
          <span className="navbar-logo-mark">H</span>
          {SITE_NAME}
        </Link>

        <nav className="navbar-links">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={isActive(l.href) ? "active" : ""}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="navbar-actions">
          <Link href="/can-ho" className="btn btn-primary btn-sm">
            Tìm căn hộ
          </Link>
          <button
            type="button"
            className="nav-toggle"
            aria-label="Mở menu"
            onClick={() => setOpen((o) => !o)}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              {open ? (
                <>
                  <path d="M18 6 6 18" />
                  <path d="M6 6l12 12" />
                </>
              ) : (
                <>
                  <path d="M3 6h18" />
                  <path d="M3 12h18" />
                  <path d="M3 18h18" />
                </>
              )}
            </svg>
          </button>
        </div>
      </div>

      <div className={`nav-drawer ${open ? "open" : ""}`}>
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            onClick={() => setOpen(false)}
            className={isActive(l.href) ? "active" : ""}
          >
            {l.label}
          </Link>
        ))}
      </div>
    </header>
  );
}
