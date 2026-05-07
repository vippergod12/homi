import Link from "next/link";
import Image from "next/image";
import type { Apartment } from "@/lib/types";
import {
  formatArea,
  formatPriceMonthly,
  formatTypeShort,
} from "@/lib/utils/format";
import { pickHero } from "@/lib/utils/image";

interface Props {
  apartment: Apartment;
  /** True cho LCP card (item đầu trong hero / featured) — giúp Core Web Vitals tốt hơn */
  priority?: boolean;
}

function MetaIcon({ d }: { d: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  );
}

export default function ApartmentCard({ apartment, priority }: Props) {
  const a = apartment;
  const hero = pickHero(a.hero_image, a.images);
  const isRented = a.status === "rented";
  const altText = `${a.name} — ${a.district_name || ""} cho thuê`.trim();

  const cardInner = (
    <>
      <div className="aptcard-image">
        {a.is_featured && !isRented && (
          <span className="aptcard-badge featured">★ Nổi bật</span>
        )}
        {isRented && <span className="aptcard-badge rented">Đã có khách</span>}
        {!isRented && !a.is_featured && (
          <span className="aptcard-badge">{formatTypeShort(a.type)}</span>
        )}
        <span className="aptcard-price">{formatPriceMonthly(a.price_monthly)}</span>
        <Image
          src={hero}
          alt={altText}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          priority={priority}
          loading={priority ? "eager" : "lazy"}
          style={{ objectFit: "cover" }}
        />
      </div>
      <div className="aptcard-body">
        <div className="aptcard-meta">
          <strong>{a.district_name || "Khu vực"}</strong>
          {a.building && (
            <>
              <span>•</span>
              <span style={{ color: "var(--text-soft)" }}>{a.building}</span>
            </>
          )}
        </div>
        <h3 className="aptcard-name">{a.name}</h3>
        <div className="aptcard-specs">
          <span title="Diện tích">
            <MetaIcon d="M3 3h18v18H3z M3 9h18 M9 3v18" />
            {formatArea(a.area_m2)}
          </span>
          <span title="Phòng ngủ">
            <MetaIcon d="M2 9h20v9H2z M5 9V6a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3 M2 18v3 M22 18v3" />
            {a.bedrooms} PN
          </span>
          <span title="Phòng tắm">
            <MetaIcon d="M5 12V5a3 3 0 1 1 6 0 M2 12h20v4a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4z M6 20v2 M18 20v2" />
            {a.bathrooms} WC
          </span>
          {a.floor !== null && a.floor !== undefined && (
            <span title="Tầng">
              <MetaIcon d="M3 21V8l9-5 9 5v13 M9 21v-8h6v8" />
              Tầng {a.floor}
            </span>
          )}
        </div>
        <div className="aptcard-cta">
          {isRented ? (
            <span className="aptcard-link aptcard-link--muted">
              Hết phòng — liên hệ để được tư vấn căn tương tự
            </span>
          ) : (
            <span className="aptcard-link">
              Xem chi tiết
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </span>
          )}
          <span style={{ fontSize: 12, color: "var(--text-soft)" }}>
            Cọc {a.deposit_months} tháng
          </span>
        </div>
      </div>
      {isRented && (
        <div className="aptcard-rented-overlay" aria-hidden="true">
          <span className="aptcard-rented-stamp">Đã cho thuê</span>
        </div>
      )}
    </>
  );

  if (isRented) {
    return (
      <article
        className="aptcard is-rented"
        aria-label={`${a.name} — đã cho thuê`}
        aria-disabled="true"
      >
        {cardInner}
      </article>
    );
  }

  return (
    <Link href={`/can-ho/${a.slug}`} className="aptcard" aria-label={a.name}>
      {cardInner}
    </Link>
  );
}
