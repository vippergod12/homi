import type { Metadata } from "next";
import Link from "next/link";
import ContactForm from "./ContactForm";
import { getEmail, getHotline, getZaloPhone, getAddress } from "@/lib/utils/zalo";
import { SITE_NAME } from "@/lib/seo/siteConfig";

export const metadata: Metadata = {
  title: "Liên hệ",
  description: `Liên hệ ${SITE_NAME} để được tư vấn căn hộ chung cư cho thuê tại TP.HCM. Hotline 24/7, hỗ trợ tiếng Anh, phản hồi trong 30 phút.`,
  alternates: { canonical: "/lien-he" },
};

export default function ContactPage() {
  const phone = getHotline() || getZaloPhone();
  const email = getEmail();
  const address = getAddress();

  return (
    <section className="section">
      <div className="container">
        <div className="breadcrumb">
          <Link href="/">Trang chủ</Link>
          <span className="breadcrumb-sep">/</span>
          <span className="breadcrumb-current">Liên hệ</span>
        </div>

        {/* === HEADER === */}
        <header className="contact-header">
          <span className="eyebrow">Liên hệ {SITE_NAME}</span>
          <h1>Hãy nói chuyện với chúng tôi.</h1>
          <p>
            Để lại nhu cầu của bạn — đội tư vấn HOMI sẽ phản hồi trong 30 phút giờ
            hành chính, kèm danh sách 5–7 căn phù hợp nhất.
          </p>
        </header>

        {/* === 2-column grid === */}
        <div className="contact-grid">
          {/* === LEFT: contact info === */}
          <aside className="contact-info">
            {phone && (
              <ContactCard
                tone="sage"
                label="Hotline · Zalo"
                value={phone}
                sub="8:00 — 21:00 mỗi ngày"
                href={`tel:${phone}`}
                numeric
                icon={
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92Z" />
                  </svg>
                }
              />
            )}

            {email && (
              <ContactCard
                tone="terra"
                label="Email"
                value={email}
                sub="Phản hồi trong vòng 30 phút"
                href={`mailto:${email}`}
                icon={
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="4" width="20" height="16" rx="2" />
                    <path d="m22 7-10 7L2 7" />
                  </svg>
                }
              />
            )}

            {address && (
              <ContactCard
                tone="cream"
                label="Văn phòng"
                value={address}
                sub="Mở cửa Thứ 2 — Thứ 7 · 9:00 — 18:00"
                icon={
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 1 1 18 0Z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                }
              />
            )}

            {/* Reassurance card */}
            <div className="contact-reassure">
              <div className="contact-reassure-eyebrow">★ Tư vấn 100% miễn phí</div>
              <p>
                Không phí môi giới ẩn cho khách thuê. Hỗ trợ tiếng Anh & hợp đồng
                song ngữ. Đội tư vấn đã được training kỹ về cả 12 khu vực TP.HCM.
              </p>
            </div>
          </aside>

          {/* === RIGHT: form === */}
          <ContactForm />
        </div>
      </div>
    </section>
  );
}

// ============================================================
// Sub-components
// ============================================================

interface ContactCardProps {
  tone: "sage" | "terra" | "cream";
  label: string;
  value: string;
  sub: string;
  href?: string;
  numeric?: boolean;
  icon: React.ReactNode;
}

function ContactCard({ tone, label, value, sub, href, numeric, icon }: ContactCardProps) {
  const content = (
    <>
      <span className={`contact-card-icon contact-card-icon--${tone}`}>{icon}</span>
      <div className="contact-card-text">
        <div className="contact-card-label">{label}</div>
        <div className={`contact-card-value${numeric ? " num" : ""}`}>{value}</div>
        <div className="contact-card-sub">{sub}</div>
      </div>
    </>
  );

  if (href) {
    return (
      <a className="contact-card" href={href}>
        {content}
      </a>
    );
  }
  return <div className="contact-card">{content}</div>;
}
