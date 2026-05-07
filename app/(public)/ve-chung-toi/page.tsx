import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { SITE_NAME, getSiteUrl } from "@/lib/seo/siteConfig";
import { aboutPageJsonLd, breadcrumbJsonLd } from "@/lib/seo/jsonld";

export const metadata: Metadata = {
  title: "Về chúng tôi",
  description: `${SITE_NAME} là nền tảng tuyển chọn căn hộ chung cư cho thuê tại TP.HCM. Chúng tôi tin rằng "nhà" là cảm giác — không chỉ là 4 bức tường.`,
  alternates: { canonical: "/ve-chung-toi" },
};

const values = [
  {
    title: "Minh bạch",
    desc: "Mọi căn hộ trên HOMI đều có giá rõ, ảnh thật, thông tin đầy đủ. Không phí ẩn, không câu kéo.",
  },
  {
    title: "Xác minh thực tế",
    desc: "Mỗi căn được đội HOMI đến tận nơi, kiểm tra giấy tờ chủ nhà, chụp ảnh & quay video.",
  },
  {
    title: "Đồng hành dài hạn",
    desc: "Sau khi ký hợp đồng, HOMI vẫn ở đây — xử lý sự cố, hỗ trợ pháp lý, gia hạn hợp đồng.",
  },
  {
    title: "Tử tế là chuẩn",
    desc: "Chúng tôi ưu tiên những chủ nhà tử tế, từ chối những trường hợp khó khăn cho khách thuê.",
  },
];

export default function AboutPage() {
  const breadcrumb = breadcrumbJsonLd([
    { name: "Trang chủ", url: getSiteUrl() },
    { name: "Về chúng tôi", url: `${getSiteUrl()}/ve-chung-toi` },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutPageJsonLd()) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      <section className="hero" style={{ paddingTop: 80 }}>
        <span className="hero-blob a" aria-hidden />
        <div className="container">
          <div className="breadcrumb">
            <Link href="/">Trang chủ</Link>
            <span className="breadcrumb-sep">/</span>
            <span className="breadcrumb-current">Về chúng tôi</span>
          </div>
          <div style={{ maxWidth: 820, marginTop: 32 }}>
            <span className="eyebrow">Câu chuyện {SITE_NAME}</span>
            <h1 className="hero-title" style={{ marginTop: 18 }}>
              Chúng tôi tin rằng <em>"nhà"</em> là cảm giác.
            </h1>
            <p className="hero-sub" style={{ maxWidth: 720 }}>
              {SITE_NAME} ra đời năm 2018 từ một câu hỏi rất đơn giản: tại sao đi thuê
              nhà ở Sài Gòn lại căng thẳng đến vậy? Mất tiền môi giới, ảnh khác xa
              thực tế, chủ nhà không nghe điện thoại sau khi ký hợp đồng. Chúng tôi
              dựng nên HOMI để chuẩn hoá lại trải nghiệm này — bằng sự tử tế.
            </p>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="story-grid">
            <div className="story-image">
              <Image
                src="https://images.unsplash.com/photo-1502672023488-70e25813eb80?auto=format&fit=crop&w=1600&q=80"
                alt={`Đội ngũ ${SITE_NAME} đang tư vấn căn hộ chung cư cho thuê`}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                loading="lazy"
                style={{ objectFit: "cover" }}
              />
              <div className="story-badge">
                <strong>40+</strong>
                <span>thành viên đội ngũ</span>
              </div>
            </div>
            <div className="story-text">
              <span className="eyebrow">Hành trình của chúng tôi</span>
              <h2 style={{ marginTop: 14 }}>
                Từ một bảng Excel đến nền tảng phục vụ hơn 12,000 khách hàng.
              </h2>
              <p>
                Năm đầu tiên, HOMI chỉ là một bảng Excel với 30 căn hộ ở Q.2 và Q.7,
                được vận hành bởi 3 founders. Chúng tôi đến tận nơi xem từng căn,
                gặp từng chủ nhà, xây dựng nên niềm tin từ những giao dịch đầu tiên.
              </p>
              <p>
                Năm 2021, HOMI ra mắt nền tảng web với hơn 200 căn hộ. Năm 2024,
                con số chạm 500+ căn hộ ở 12 khu vực TP.HCM. Và mỗi năm, chỉ số
                NPS (mức độ hài lòng của khách) đều trên 88.
              </p>
              <p>
                Chúng tôi không phải agency môi giới. Chúng tôi là <strong>người
                bạn đồng hành</strong> trong hành trình bạn tìm chỗ an cư.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section" style={{ background: "var(--cream-100)" }}>
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Giá trị cốt lõi</span>
              <h2 style={{ marginTop: 14 }}>
                4 nguyên tắc làm việc của HOMI
              </h2>
              <p>
                Tất cả thành viên HOMI đều cam kết với 4 giá trị này. Nếu chúng tôi
                không làm đúng — bạn có quyền nhắc nhở.
              </p>
            </div>
          </div>
          <div className="steps">
            {values.map((v, i) => (
              <div className="step" key={v.title}>
                <div className="step-num">0{i + 1}</div>
                <h3>{v.title}</h3>
                <p>{v.desc}</p>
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
                  Tham gia cùng HOMI
                </span>
                <h2 style={{ marginTop: 16 }}>
                  Bạn là chủ nhà? Bạn muốn làm việc cùng HOMI?
                </h2>
                <p>
                  Chúng tôi luôn tìm thêm những căn hộ chất lượng và những con người
                  cùng giá trị để mở rộng đội ngũ.
                </p>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <Link href="/lien-he" className="btn btn-accent btn-lg" style={{ justifyContent: "center" }}>
                  Liên hệ với HOMI
                </Link>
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
                  Xem căn hộ
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
