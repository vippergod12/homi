"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { apiLogin, setToken } from "@/lib/api-client";
import { SITE_NAME } from "@/lib/seo/siteConfig";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { token } = await apiLogin(username, password);
      setToken(token);
      router.push("/admin");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Đăng nhập thất bại");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "var(--cream-100)",
        padding: 24,
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 420,
          background: "var(--cream-50)",
          padding: 40,
          borderRadius: "var(--r-lg)",
          boxShadow: "var(--shadow-lg)",
          border: "1px solid var(--line)",
        }}
      >
        <Link href="/" style={{ display: "inline-flex", alignItems: "center", gap: 10, marginBottom: 22 }}>
          <span className="navbar-logo-mark">H</span>
          <span style={{ fontFamily: "var(--font-display), serif", fontSize: 22, fontWeight: 700 }}>
            {SITE_NAME}
          </span>
        </Link>
        <h1 style={{ fontSize: 28 }}>Đăng nhập quản trị</h1>
        <p style={{ color: "var(--text-soft)", marginTop: 8, fontSize: 14, lineHeight: 1.6 }}>
          Truy cập trang quản lý căn hộ và khu vực.
        </p>

        <form onSubmit={submit} style={{ marginTop: 28, display: "grid", gap: 16 }}>
          <div>
            <label className="label">Tài khoản</label>
            <input
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin"
              autoComplete="username"
            />
          </div>
          <div>
            <label className="label">Mật khẩu</label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
            />
          </div>

          {error && (
            <div
              style={{
                padding: "10px 14px",
                borderRadius: 10,
                background: "rgba(187,106,58,0.10)",
                color: "var(--terra-700)",
                fontSize: 13.5,
                border: "1px solid rgba(187,106,58,0.20)",
              }}
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary btn-lg"
            style={{ justifyContent: "center" }}
            disabled={loading}
          >
            {loading ? "Đang đăng nhập..." : "Đăng nhập"}
          </button>

          <Link
            href="/"
            style={{
              textAlign: "center",
              marginTop: 4,
              color: "var(--text-soft)",
              fontSize: 13.5,
            }}
          >
            ← Về trang chủ
          </Link>
        </form>
      </div>
    </main>
  );
}
