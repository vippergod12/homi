"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { apiMe, clearToken, getToken } from "@/lib/api-client";
import { SITE_NAME } from "@/lib/seo/siteConfig";

const links = [
  { href: "/admin", label: "Tổng quan", icon: "📊" },
  { href: "/admin/apartments", label: "Căn hộ", icon: "🏠" },
  { href: "/admin/districts", label: "Khu vực", icon: "📍" },
];

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<{ id: number; username: string } | null>(null);
  const [ready, setReady] = useState(false);

  const isLogin = pathname === "/admin/login";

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
      <aside className="admin-side">
        <Link href="/admin" className="admin-brand">
          <span className="navbar-logo-mark" style={{ background: "var(--terra-500)" }}>
            H
          </span>
          {SITE_NAME}
        </Link>
        <nav className="admin-nav">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={isActive(l.href) ? "active" : ""}>
              <span>{l.icon}</span>
              <span>{l.label}</span>
            </Link>
          ))}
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
