import Link from "next/link";
import Image from "next/image";
import type { Apartment } from "@/lib/types";
import { pickHero } from "@/lib/utils/image";
import { formatPriceMonthly } from "@/lib/utils/format";

interface Props {
  hero: Apartment[];
}

const FALLBACK = [
  "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1600&q=80",
];

export default function Hero({ hero }: Props) {
  const main = hero[0];
  const second = hero[1];

  const img1 = main ? pickHero(main.hero_image, main.images) : FALLBACK[0];
  const img2 = second ? pickHero(second.hero_image, second.images) : FALLBACK[1];

  return (
    <section className="hero">
      <span className="hero-blob a" aria-hidden />
      <span className="hero-blob b" aria-hidden />

      <div className="container hero-grid">
        <div>
          <span className="eyebrow">Cho thuê căn hộ chung cư cao cấp</span>
          <h1 className="hero-title">
            Tìm <em>ngôi nhà</em> đúng <br />
            phong cách của bạn.
          </h1>
          <p className="hero-sub">
            HOMI tuyển chọn các căn hộ chung cư hạng A tại TP.HCM — đầy đủ nội thất,
            view đẹp, chính chủ, sẵn sàng dọn vào. Bạn chỉ việc chọn nơi mình
            muốn gọi là "nhà".
          </p>

          <div className="hero-cta">
            <Link href="/can-ho" className="btn btn-primary btn-lg">
              Khám phá căn hộ
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </Link>
            <Link href="/lien-he" className="btn btn-outline btn-lg">
              Tư vấn miễn phí
            </Link>
          </div>

          <div className="hero-stats">
            <div>
              <div className="hero-stat-num">500+</div>
              <div className="hero-stat-label">CĂN HỘ TRONG HỆ THỐNG</div>
            </div>
            <div>
              <div className="hero-stat-num">12</div>
              <div className="hero-stat-label">KHU VỰC TPHCM</div>
            </div>
            <div>
              <div className="hero-stat-num">4.9★</div>
              <div className="hero-stat-label">ĐÁNH GIÁ TỪ KHÁCH</div>
            </div>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-image-card hero-image-1">
            <Image
              src={img1}
              alt={main?.name || "Căn hộ chung cư cao cấp HOMI cho thuê tại TP.HCM"}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              priority
              fetchPriority="high"
              style={{ objectFit: "cover" }}
            />
          </div>
          <div className="hero-image-card hero-image-2">
            <Image
              src={img2}
              alt={second?.name || "Căn hộ HOMI"}
              fill
              sizes="(max-width: 768px) 60vw, 30vw"
              loading="lazy"
              style={{ objectFit: "cover" }}
            />
          </div>

          {main && (
            <Link
              href={`/can-ho/${main.slug}`}
              className="hero-tag"
              style={{ textDecoration: "none" }}
            >
              <span className="hero-tag-eyebrow">★ Nổi bật tuần này</span>
              <span className="hero-tag-title">{main.name.split(" — ")[0]}</span>
              <span className="hero-tag-desc">
                {main.district_name} • {formatPriceMonthly(main.price_monthly)}
              </span>
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
