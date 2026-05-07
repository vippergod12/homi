import type { Metadata } from "next";
import Link from "next/link";
import { getZaloUrl } from "@/lib/utils/zalo";
import { SITE_NAME, getSiteUrl } from "@/lib/seo/siteConfig";
import { breadcrumbJsonLd, faqJsonLd } from "@/lib/seo/jsonld";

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

const FAQS = [
  {
    q: "HOMI có thu phí môi giới của khách thuê không?",
    a: "Không. Tất cả dịch vụ tìm nhà, dẫn đi xem nhà, soạn thảo hợp đồng cho khách thuê đều miễn phí 100%. HOMI thu phí từ phía chủ nhà cho dịch vụ quản lý cho thuê.",
  },
  {
    q: "Bao lâu thì tôi nhận được danh sách căn hộ phù hợp?",
    a: "Trong giờ hành chính, đội tư vấn HOMI sẽ phản hồi trong vòng 30 phút. Bạn sẽ nhận được 5–7 căn phù hợp nhất kèm video, ảnh thật và lịch hẹn xem nhà trong vòng 2 giờ.",
  },
  {
    q: "Hợp đồng thuê có hỗ trợ song ngữ Việt - Anh không?",
    a: "Có. Tất cả khách expat sẽ được HOMI cung cấp hợp đồng song ngữ Việt-Anh, có công chứng nếu cần. Đội ngũ HOMI cũng có người nói tiếng Anh để tư vấn các vấn đề pháp lý cơ bản.",
  },
  {
    q: "Sau khi ký hợp đồng, HOMI có còn hỗ trợ tôi không?",
    a: "Có. HOMI hỗ trợ xuyên suốt thời gian thuê: xử lý sự cố trong 30 phút (giờ hành chính), kết nối thợ điện/nước/điều hoà, tư vấn gia hạn hợp đồng và hỗ trợ chuyển nhà khi hết hạn.",
  },
  {
    q: "Tôi có thể thuê căn hộ ngắn hạn dưới 6 tháng được không?",
    a: "Mỗi căn hộ trên HOMI có ràng buộc thời gian thuê tối thiểu khác nhau (thường 6–12 tháng). Bạn có thể lọc trên trang căn hộ hoặc liên hệ đội tư vấn để được giới thiệu các căn cho thuê ngắn hạn.",
  },
  {
    q: "HOMI có cho thuê căn hộ ngoài TP.HCM không?",
    a: "Hiện tại HOMI chỉ tập trung vào thị trường TP.HCM với 12 khu vực được phủ kín. Trong tương lai chúng tôi sẽ mở rộng ra Hà Nội và Đà Nẵng — đăng ký nhận tin để được thông báo sớm.",
  },
];

export default function ServicesPage() {
  const zalo = getZaloUrl(
    "Chào HOMI, mình muốn tìm hiểu thêm về các dịch vụ của shop."
  );
  const breadcrumb = breadcrumbJsonLd([
    { name: "Trang chủ", url: getSiteUrl() },
    { name: "Dịch vụ", url: `${getSiteUrl()}/dich-vu` },
  ]);
  const faq = faqJsonLd(FAQS);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faq) }}
      />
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
                <h2 style={{ fontSize: 22, marginBottom: 0 }}>{s.title}</h2>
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

      {/* FAQ — schema FAQPage giúp Google show FAQ rich snippet */}
      <section className="section" style={{ background: "var(--cream-100)" }}>
        <div className="container" style={{ maxWidth: 880 }}>
          <div style={{ textAlign: "center", marginBottom: 40 }}>
            <span className="eyebrow">Câu hỏi thường gặp</span>
            <h2 style={{ marginTop: 14 }}>
              Mọi điều bạn cần biết trước khi thuê.
            </h2>
            <p style={{ color: "var(--text-soft)", marginTop: 12, lineHeight: 1.6 }}>
              Nếu chưa thấy câu trả lời cho thắc mắc của bạn — gửi tin nhắn qua
              Zalo, đội ngũ HOMI sẽ trả lời trong 30 phút.
            </p>
          </div>
          <div style={{ display: "grid", gap: 14 }}>
            {FAQS.map((it, i) => (
              <details key={i} className="faq-item">
                <summary>{it.q}</summary>
                <p>{it.a}</p>
              </details>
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
