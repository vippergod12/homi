"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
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

  // Đóng drawer mỗi khi user điều hướng sang trang mới
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Esc đóng drawer + lock body scroll khi mở
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname?.startsWith(href);

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        {/* Logo — bên trái */}
        <Link href="/" className="navbar-logo" onClick={() => setOpen(false)}>
          <span className="navbar-logo-mark">H</span>
          {SITE_NAME}
        </Link>

        {/* Menu desktop — chỉ hiện ≥ 1024px */}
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

        {/* Actions — bên phải. Mobile: chỉ còn nút hamburger. */}
        <div className="navbar-actions">
          <Link href="/can-ho" className="btn btn-primary btn-sm navbar-cta">
            Tìm căn hộ
          </Link>
          <button
            type="button"
            className="nav-toggle"
            aria-label={open ? "Đóng menu" : "Mở menu"}
            aria-expanded={open}
            aria-controls="mobile-nav-drawer"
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

      {/* Backdrop mờ phía sau drawer khi mở */}
      <div
        className={`nav-backdrop${open ? " open" : ""}`}
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />

      {/* Drawer — slide-down từ navbar */}
      <div
        id="mobile-nav-drawer"
        className={`nav-drawer ${open ? "open" : ""}`}
        aria-hidden={!open}
      >
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            onClick={() => setOpen(false)}
            className={isActive(l.href) ? "active" : ""}
            tabIndex={open ? 0 : -1}
          >
            {l.label}
          </Link>
        ))}
      </div>
    </header>
  );
}
