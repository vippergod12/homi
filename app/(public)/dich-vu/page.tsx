import type { Metadata } from "next";
import Link from "next/link";
import { getZaloUrl } from "@/lib/utils/zalo";
import { SITE_NAME } from "@/lib/seo/siteConfig";

export const metadata: Metadata = {
  title: "Dịch vụ HOMI",
  description:
    "HOMI cung cấp đầy đủ các dịch vụ về thuê căn hộ chung cư: tìm nhà, tư vấn ngân sách, hỗ trợ ký hợp đồng, dọn nhà, sửa chữa và quản lý cho chủ nhà.",
  alternates: { canonical: "/dich-vu" },
};

const services = [
  {
    icon: "🏠",
    title: "Tìm nhà cho khách thuê",
    desc: "Lắng nghe nhu cầu, ngân sách, phong cách sống. Trong vòng 2 giờ, gửi 5-7 căn phù hợp kèm video & lịch xem nhà.",
    bullets: ["Miễn phí 100% cho khách thuê", "Đi xem nhà cùng tư vấn viên", "Hỗ trợ thương lượng giá"],
  },
  {
    icon: "📑",
    title: "Hỗ trợ pháp lý & hợp đồng",
    desc: "Soạn thảo hợp đồng song ngữ Việt-Anh, kiểm tra pháp lý chủ nhà, làm biên bản kiểm kê nội thất chi tiết.",
    bullets: ["Hợp đồng minh bạch", "Kiểm kê nội thất bằng hình ảnh", "Tư vấn quyền lợi & nghĩa vụ"],
  },
  {
    icon: "🏢",
    title: "Quản lý căn hộ cho chủ nhà",
    desc: "Đăng tin, sàng lọc khách, ký hợp đồng, thu tiền, xử lý sự cố. Chủ nhà chỉ việc nhận tiền hằng tháng.",
    bullets: ["Phí 1 tháng / năm", "Khách thuê chất lượng cao", "Báo cáo định kỳ"],
  },
  {
    icon: "🚚",
    title: "Dịch vụ chuyển nhà",
    desc: "Đối tác chuyển nhà uy tín, đóng gói cẩn thận, vận chuyển nhanh. Đặc biệt cho khách HOMI giảm 15%.",
    bullets: ["Tài xế chuyên nghiệp", "Bảo hiểm hàng hoá", "Báo giá rõ ràng"],
  },
  {
    icon: "🔧",
    title: "Sửa chữa & bảo trì",
    desc: "Đội ngũ thợ điện, nước, điều hoà, đồ gỗ. Hotline 24/7 cho khách thuê tại HOMI.",
    bullets: ["Phản hồi trong 30 phút", "Báo giá trước khi làm", "Bảo hành 30 ngày"],
  },
  {
    icon: "🌐",
    title: "Hỗ trợ expat",
    desc: "Tư vấn tiếng Anh, hợp đồng song ngữ, hỗ trợ visa, ngân hàng, mở tài khoản internet.",
    bullets: ["English-speaking team", "Tax & visa basics", "Local SIM, banking, internet"],
  },
];

export default function ServicesPage() {
  const zalo = getZaloUrl(
    "Chào HOMI, mình muốn tìm hiểu thêm về các dịch vụ của shop."
  );
  return (
    <>
      <section className="section">
        <div className="container">
          <div className="breadcrumb">
            <Link href="/">Trang chủ</Link>
            <span className="breadcrumb-sep">/</span>
            <span className="breadcrumb-current">Dịch vụ</span>
          </div>

          <div style={{ marginTop: 32, maxWidth: 760 }}>
            <span className="eyebrow">Dịch vụ {SITE_NAME}</span>
            <h1 style={{ marginTop: 14 }}>
              Không chỉ là tìm nhà — mà là chăm cho bạn an cư.
            </h1>
            <p style={{ marginTop: 18, color: "var(--text-soft)", fontSize: 17, lineHeight: 1.7 }}>
              Từ việc đầu tiên là tìm căn hộ cho đến việc cuối cùng là chấm dứt
              hợp đồng — HOMI đồng hành cùng bạn ở mọi giai đoạn. Mỗi dịch vụ đều
              được thiết kế để giảm tối đa stress của một lần dọn nhà.
            </p>
          </div>
        </div>
      </section>

      <section className="section-tight">
        <div className="container">
          <div
            className="grid"
            style={{ gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))" }}
          >
            {services.map((s) => (
              <div key={s.title} className="card" style={{ padding: 28 }}>
                <div
                  style={{
                    fontSize: 34,
                    width: 60,
                    height: 60,
                    background: "var(--sage-100)",
                    borderRadius: 16,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: 18,
                  }}
                >
                  {s.icon}
                </div>
                <h3>{s.title}</h3>
                <p style={{ color: "var(--text-soft)", lineHeight: 1.65, marginTop: 10 }}>
                  {s.desc}
                </p>
                <ul style={{ listStyle: "none", padding: 0, margin: "16px 0 0", display: "grid", gap: 8 }}>
                  {s.bullets.map((b) => (
                    <li
                      key={b}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        fontSize: 13.5,
                        color: "var(--ink-700)",
                      }}
                    >
                      <span
                        style={{
                          display: "inline-block",
                          width: 18,
                          height: 18,
                          background: "var(--sage-100)",
                          color: "var(--sage-700)",
                          borderRadius: 999,
                          textAlign: "center",
                          fontSize: 12,
                          lineHeight: "18px",
                          fontWeight: 700,
                        }}
                      >
                        ✓
                      </span>
                      {b}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="big-cta">
            <div className="big-cta-grid">
              <div>
                <span className="eyebrow" style={{ color: "var(--terra-300)" }}>
                  Cần tư vấn riêng?
                </span>
                <h2 style={{ marginTop: 16 }}>
                  Mỗi nhu cầu đều khác nhau. Hãy nói chuyện với chuyên viên HOMI.
                </h2>
                <p>
                  Để lại lời nhắn qua Zalo, đội tư vấn sẽ phản hồi trong 30 phút giờ
                  hành chính. Tư vấn không tính phí và không cần hồ sơ.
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
                  Chat ngay với HOMI
                </a>
                <Link
                  href="/lien-he"
                  className="btn btn-lg"
                  style={{
                    justifyContent: "center",
                    background: "rgba(250,245,233,0.10)",
                    color: "var(--cream-50)",
                    border: "1px solid rgba(250,245,233,0.18)",
                  }}
                >
                  Gửi yêu cầu qua form
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
