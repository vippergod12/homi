import Link from "next/link";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/seo/siteConfig";
import { getZaloPhone, getEmail, getAddress, getHotline } from "@/lib/utils/zalo";

export default function Footer() {
  const phone = getHotline() || getZaloPhone();
  const email = getEmail();
  const address = getAddress();
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="navbar-logo" style={{ color: "var(--cream-50)", marginBottom: 16 }}>
              <span className="navbar-logo-mark" style={{ background: "var(--terra-500)" }}>
                H
              </span>
              {SITE_NAME}
            </div>
            <p style={{ color: "rgba(250,245,233,0.65)", lineHeight: 1.7, fontSize: 14.5, maxWidth: 360 }}>
              {SITE_TAGLINE}. Chúng tôi tuyển chọn các căn hộ chung cư cao cấp,
              đầy đủ nội thất, sẵn sàng đón bạn về sống.
            </p>
          </div>

          <div>
            <h4>Khám phá</h4>
            <Link href="/can-ho">Tất cả căn hộ</Link>
            <Link href="/khu-vuc/quan-1">Q.1 Trung tâm</Link>
            <Link href="/khu-vuc/quan-2-thu-duc">Q.2 Thảo Điền</Link>
            <Link href="/khu-vuc/quan-7-phu-my-hung">Q.7 Phú Mỹ Hưng</Link>
            <Link href="/khu-vuc/binh-thanh">Bình Thạnh</Link>
            <Link href="/khu-vuc/thu-duc-vinhomes-grand-park">Vinhomes Grand Park</Link>
          </div>

          <div>
            <h4>Về chúng tôi</h4>
            <Link href="/ve-chung-toi">Câu chuyện HOMI</Link>
            <Link href="/dich-vu">Dịch vụ</Link>
            <Link href="/lien-he">Liên hệ</Link>
            <Link href="/admin/login">Đăng nhập admin</Link>
          </div>

          <div>
            <h4>Liên hệ</h4>
            {phone && <a href={`tel:${phone}`}>Hotline: {phone}</a>}
            {email && <a href={`mailto:${email}`}>{email}</a>}
            {address && (
              <span style={{ display: "block", fontSize: 14.5, color: "rgba(250,245,233,0.72)", padding: "6px 0" }}>
                {address}
              </span>
            )}
            <span
              style={{
                display: "inline-block",
                marginTop: 14,
                fontSize: 12,
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                color: "var(--terra-300)",
                fontWeight: 700,
              }}
            >
              Mở cửa 8:00 — 21:00 mọi ngày
            </span>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {year} {SITE_NAME}. Toàn bộ thông tin căn hộ mang tính minh hoạ.</span>
          <span>Made with care · Sài Gòn</span>
        </div>
      </div>
    </footer>
  );
}
