import Link from "next/link";
import { getZaloUrl } from "@/lib/utils/zalo";

export default function BigCTA() {
  const zalo = getZaloUrl(
    "Chào HOMI, mình muốn được tư vấn căn hộ phù hợp ngân sách & nhu cầu của mình."
  );

  return (
    <section className="section">
      <div className="container">
        <div className="big-cta">
          <div className="big-cta-grid">
            <div>
              <span className="eyebrow" style={{ color: "var(--terra-300)" }}>
                Sẵn sàng tìm nhà?
              </span>
              <h2 style={{ marginTop: 16 }}>
                Nói cho chúng tôi biết phong cách sống của bạn — HOMI sẽ tìm căn phù hợp.
              </h2>
              <p>
                Để lại yêu cầu qua Zalo. Chỉ trong 2 giờ làm việc, đội tư vấn sẽ
                gửi 5-7 căn phù hợp nhất kèm hình ảnh thực tế và lịch xem nhà.
              </p>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <a
                href={zalo}
                target="_blank"
                rel="noreferrer noopener"
                className="btn btn-accent btn-lg"
                style={{ justifyContent: "center" }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C6.48 2 2 6.03 2 11c0 2.53 1.17 4.81 3.06 6.45L4 22l4.74-1.95C9.74 20.55 10.86 21 12 21c5.52 0 10-4.03 10-10S17.52 2 12 2Z" />
                </svg>
                Tư vấn qua Zalo
              </a>
              <Link
                href="/can-ho"
                className="btn btn-lg"
                style={{
                  justifyContent: "center",
                  background: "rgba(250,245,233,0.10)",
                  color: "var(--cream-50)",
                  border: "1px solid rgba(250,245,233,0.18)",
                }}
              >
                Tự duyệt căn hộ
              </Link>
              <span style={{ fontSize: 13, color: "rgba(250,245,233,0.55)", textAlign: "center", marginTop: 4 }}>
                Phản hồi trong 30 phút · 8h - 21h mọi ngày
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
