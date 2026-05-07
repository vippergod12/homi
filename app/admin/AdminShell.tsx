"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { apiListContacts, apiMe, clearToken, getToken } from "@/lib/api-client";
import { SITE_NAME } from "@/lib/seo/siteConfig";

const links = [
  { href: "/admin", label: "Tổng quan", icon: "📊" },
  { href: "/admin/apartments", label: "Căn hộ", icon: "🏠" },
  { href: "/admin/districts", label: "Khu vực", icon: "📍" },
  { href: "/admin/tieu-bieu", label: "Tiêu biểu", icon: "★" },
  { href: "/admin/lien-he", label: "Liên hệ", icon: "✉" },
];

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<{ id: number; username: string } | null>(null);
  const [ready, setReady] = useState(false);
  const [unreadContact, setUnreadContact] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isLogin = pathname === "/admin/login";

  // Đóng drawer khi điều hướng
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Esc đóng drawer + lock body scroll khi mở
  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  useEffect(() => {
    if (isLogin) {
      setReady(true);
      return;
    }
    if (!getToken()) {
      router.replace("/admin/login");
      return;
    }
    apiMe()
      .then((u) => {
        setUser(u);
        setReady(true);
      })
      .catch(() => {
        clearToken();
        router.replace("/admin/login");
      });
  }, [isLogin, router]);

  // Poll số tin nhắn chưa đọc — refresh khi đổi trang để cập nhật ngay sau khi xem
  useEffect(() => {
    if (isLogin || !ready) return;
    let active = true;
    const tick = async () => {
      try {
        const data = await apiListContacts({ status: "new", limit: 1 });
        if (active) setUnreadContact(data.summary?.new || 0);
      } catch {
        // ignore
      }
    };
    tick();
    const id = window.setInterval(tick, 60000);
    return () => {
      active = false;
      window.clearInterval(id);
    };
  }, [isLogin, ready, pathname]);

  if (isLogin) return <>{children}</>;
  if (!ready) {
    return (
      <main
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "var(--text-soft)",
        }}
      >
        Đang tải...
      </main>
    );
  }

  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname?.startsWith(href);

  const logout = () => {
    clearToken();
    router.replace("/admin/login");
  };

  return (
    <div className="admin-shell">
      {/* Mobile top bar — chỉ hiện < 1024px. Logo trái, hamburger phải. */}
      <header className="admin-mobile-bar">
        <Link href="/admin" className="admin-mobile-brand">
          <span
            className="navbar-logo-mark"
            style={{ background: "var(--terra-500)" }}
          >
            H
          </span>
          {SITE_NAME}
        </Link>
        {unreadContact > 0 && (
          <Link
            href="/admin/lien-he"
            className="admin-mobile-badge num"
            aria-label={`${unreadContact} tin chưa đọc`}
          >
            ✉ {unreadContact > 99 ? "99+" : unreadContact}
          </Link>
        )}
        <button
          type="button"
          className="admin-mobile-burger"
          onClick={() => setMobileOpen(true)}
          aria-label="Mở menu điều hướng"
          aria-expanded={mobileOpen}
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <line x1="4" y1="7" x2="20" y2="7" />
            <line x1="4" y1="12" x2="20" y2="12" />
            <line x1="4" y1="17" x2="20" y2="17" />
          </svg>
        </button>
      </header>

      {/* Backdrop overlay khi drawer mở */}
      {mobileOpen && (
        <div
          className="admin-mobile-overlay"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`admin-side${mobileOpen ? " is-mobile-open" : ""}`}
      >
        <button
          type="button"
          className="admin-side-close"
          onClick={() => setMobileOpen(false)}
          aria-label="Đóng menu"
        >
          ✕
        </button>
        <Link href="/admin" className="admin-brand">
          <span className="navbar-logo-mark" style={{ background: "var(--terra-500)" }}>
            H
          </span>
          {SITE_NAME}
        </Link>
        <nav className="admin-nav">
          {links.map((l) => {
            const showBadge = l.href === "/admin/lien-he" && unreadContact > 0;
            return (
              <Link
                key={l.href}
                href={l.href}
                className={isActive(l.href) ? "active" : ""}
              >
                <span>{l.icon}</span>
                <span>{l.label}</span>
                {showBadge && (
                  <span className="admin-nav-badge num" aria-label={`${unreadContact} tin chưa đọc`}>
                    {unreadContact > 99 ? "99+" : unreadContact}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
        <div style={{ marginTop: "auto", paddingTop: 32 }}>
          <div
            style={{
              padding: 14,
              borderRadius: 10,
              background: "rgba(250,245,233,0.06)",
              fontSize: 13,
              color: "rgba(250,245,233,0.80)",
              marginBottom: 10,
            }}
          >
            <div style={{ fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase", opacity: 0.6 }}>
              Đăng nhập
            </div>
            <div style={{ fontWeight: 600, marginTop: 2 }}>{user?.username}</div>
          </div>
          <button
            type="button"
            onClick={logout}
            style={{
              width: "100%",
              padding: "10px 14px",
              background: "transparent",
              color: "var(--cream-100)",
              border: "1px solid rgba(250,245,233,0.18)",
              borderRadius: 10,
              cursor: "pointer",
              fontSize: 13.5,
              fontWeight: 500,
            }}
          >
            Đăng xuất
          </button>
          <Link
            href="/"
            style={{
              display: "block",
              marginTop: 8,
              textAlign: "center",
              fontSize: 12.5,
              color: "rgba(250,245,233,0.55)",
              padding: "8px 0",
            }}
          >
            ← Xem website
          </Link>
        </div>
      </aside>
      <div className="admin-main">{children}</div>
    </div>
  );
}
