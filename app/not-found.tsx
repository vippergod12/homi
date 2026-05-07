import Link from "next/link";

export default function NotFound() {
  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 40,
      }}
    >
      <div style={{ textAlign: "center", maxWidth: 520 }}>
        <div
          className="num"
          style={{
            fontFamily: "var(--font-display), serif",
            fontSize: 140,
            color: "var(--terra-300)",
            lineHeight: 1,
            fontWeight: 500,
            letterSpacing: "-0.04em",
            fontStyle: "italic",
          }}
        >
          404
        </div>
        <h1 style={{ marginTop: 12 }}>Không tìm thấy trang</h1>
        <p style={{ color: "var(--text-soft)", marginTop: 12, lineHeight: 1.6 }}>
          Có thể trang đã được di dời hoặc căn hộ này đã có khách thuê. Bạn thử xem
          các căn hộ khác xem nhé.
        </p>
        <div style={{ marginTop: 28, display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <Link href="/" className="btn btn-primary">
            Về trang chủ
          </Link>
          <Link href="/can-ho" className="btn btn-outline">
            Xem căn hộ
          </Link>
        </div>
      </div>
    </main>
  );
}
