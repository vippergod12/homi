import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getApartment, getRelatedApartments, getAllApartmentSlugs } from "@/lib/data";
import {
  formatArea,
  formatDate,
  formatFurnishedLabel,
  formatPrice,
  formatPriceFull,
  formatPriceMonthly,
  formatStatusLabel,
  formatTypeLabel,
} from "@/lib/utils/format";
import { pickHero } from "@/lib/utils/image";
import { buildApartmentZaloMessage, getHotline, getZaloUrl } from "@/lib/utils/zalo";
import ApartmentCard from "@/components/ApartmentCard";
import { apartmentJsonLd, breadcrumbJsonLd } from "@/lib/seo/jsonld";
import { getSiteUrl, SITE_NAME } from "@/lib/seo/siteConfig";

export const revalidate = 60;
export const dynamicParams = true;

export async function generateStaticParams() {
  try {
    const rows = await getAllApartmentSlugs();
    return rows.slice(0, 100).map((r) => ({ slug: r.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const a = await getApartment(params.slug);
  if (!a) return { title: "Không tìm thấy căn hộ" };

  const desc =
    a.short_description ||
    `${formatTypeLabel(a.type)} • ${formatArea(a.area_m2)} • ${formatPriceMonthly(a.price_monthly)} • ${a.district_name}.`;
  const url = `${getSiteUrl()}/can-ho/${a.slug}`;

  return {
    title: a.name,
    description: desc,
    alternates: { canonical: `/can-ho/${a.slug}` },
    openGraph: {
      title: `${a.name} — ${SITE_NAME}`,
      description: desc,
      url,
      type: "article",
      // OG image được auto-generate bởi `app/(public)/can-ho/[slug]/opengraph-image.tsx`
      // bao gồm ảnh thật của căn hộ + giá + tên — đẹp hơn ảnh raw.
    },
    twitter: {
      card: "summary_large_image",
      title: a.name,
      description: desc,
    },
    other: {
      "og:price:amount": String(a.price_monthly),
      "og:price:currency": "VND",
    },
  };
}

export default async function ApartmentDetail({
  params,
}: {
  params: { slug: string };
}) {
  const a = await getApartment(params.slug);
  if (!a) notFound();

  const related = await getRelatedApartments(a.id, a.district_id, 4);
  const hero = pickHero(a.hero_image, a.images);
  const gallery = a.images && a.images.length ? a.images : [hero];
  const phone = a.contact_phone || getHotline();
  const zalo = getZaloUrl(buildApartmentZaloMessage(a.name, a.slug));

  const jsonld = apartmentJsonLd(a);
  const breadcrumb = breadcrumbJsonLd([
    { name: "Trang chủ", url: getSiteUrl() },
    { name: "Căn hộ", url: `${getSiteUrl()}/can-ho` },
    { name: a.name, url: `${getSiteUrl()}/can-ho/${a.slug}` },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonld) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />

      <section style={{ background: "var(--cream-100)", padding: "32px 0" }}>
        <div className="container">
          <div className="breadcrumb">
            <Link href="/">Trang chủ</Link>
            <span className="breadcrumb-sep">/</span>
            <Link href="/can-ho">Căn hộ</Link>
            <span className="breadcrumb-sep">/</span>
            {a.district_slug && (
              <>
                <Link href={`/khu-vuc/${a.district_slug}`}>{a.district_name}</Link>
                <span className="breadcrumb-sep">/</span>
              </>
            )}
            <span className="breadcrumb-current">{a.name}</span>
          </div>
        </div>
      </section>

      <section className="section-tight">
        <div className="container">
          {/* Title block */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              flexWrap: "wrap",
              alignItems: "end",
              gap: 24,
              marginBottom: 32,
            }}
          >
            <div style={{ flex: "1 1 600px" }}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
                {a.is_featured && <span className="chip chip-terra">★ Nổi bật</span>}
                <span className="chip chip-sage">{formatTypeLabel(a.type)}</span>
                <span className="chip chip-line">{formatStatusLabel(a.status)}</span>
                {a.building && <span className="chip">{a.building}</span>}
              </div>
              <h1 style={{ fontSize: "clamp(2.2rem, 4vw, 3.4rem)", lineHeight: 1.1 }}>
                {a.name}
              </h1>
              {a.address && (
                <p style={{ marginTop: 12, color: "var(--text-soft)", fontSize: 15 }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ display: "inline", marginRight: 6, verticalAlign: "-2px" }}>
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 1 1 18 0Z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  {a.address}
                </p>
              )}
            </div>
            <div style={{ textAlign: "right" }}>
              <div className="detail-price">
                {formatPriceMonthly(a.price_monthly)}
              </div>
              <div style={{ fontSize: 13, color: "var(--text-soft)", marginTop: 4 }}>
                ({formatPriceFull(a.price_monthly)} / tháng)
              </div>
            </div>
          </div>

          {/* Gallery */}
          <div className="detail-gallery">
            <div>
              <Image
                src={gallery[0]}
                alt={`${a.name} — ảnh chính`}
                fill
                sizes="(max-width: 768px) 100vw, 60vw"
                priority
                fetchPriority="high"
                style={{ objectFit: "cover" }}
              />
            </div>
            <div>
              <Image
                src={gallery[1] || gallery[0]}
                alt={`${a.name} — ảnh 2`}
                fill
                sizes="(max-width: 768px) 100vw, 30vw"
                loading="lazy"
                style={{ objectFit: "cover" }}
              />
            </div>
            <div>
              <Image
                src={gallery[2] || gallery[1] || gallery[0]}
                alt={`${a.name} — ảnh 3`}
                fill
                sizes="(max-width: 768px) 100vw, 30vw"
                loading="lazy"
                style={{ objectFit: "cover" }}
              />
            </div>
            {gallery[3] && (
              <div>
                <Image
                  src={gallery[3]}
                  alt={`${a.name} — ảnh 4`}
                  fill
                  sizes="(max-width: 768px) 100vw, 30vw"
                  loading="lazy"
                  style={{ objectFit: "cover" }}
                />
              </div>
            )}
            {gallery[4] && (
              <div>
                <Image
                  src={gallery[4]}
                  alt={`${a.name} — ảnh 5`}
                  fill
                  sizes="(max-width: 768px) 100vw, 30vw"
                  loading="lazy"
                  style={{ objectFit: "cover" }}
                />
              </div>
            )}
          </div>

          {/* Main content */}
          <div className="detail-grid">
            <div>
              <h2>Mô tả căn hộ</h2>
              <div className="divider" />
              {a.short_description && (
                <p
                  style={{
                    fontFamily: "var(--font-display), serif",
                    fontSize: 22,
                    lineHeight: 1.45,
                    color: "var(--ink-800)",
                    marginBottom: 20,
                  }}
                >
                  {a.short_description}
                </p>
              )}
              {a.description && (
                <div
                  className="rte-output"
                  dangerouslySetInnerHTML={{ __html: a.description }}
                />
              )}

              <h3 style={{ marginTop: 48 }}>Thông số chi tiết</h3>
              <div className="divider" />
              <div className="spec-list">
                <div className="spec-item">
                  <div className="spec-item-label">Diện tích</div>
                  <div className="spec-item-value">{formatArea(a.area_m2)}</div>
                </div>
                <div className="spec-item">
                  <div className="spec-item-label">Loại căn</div>
                  <div className="spec-item-value">{formatTypeLabel(a.type)}</div>
                </div>
                <div className="spec-item">
                  <div className="spec-item-label">Phòng ngủ</div>
                  <div className="spec-item-value">{a.bedrooms} phòng</div>
                </div>
                <div className="spec-item">
                  <div className="spec-item-label">Phòng tắm</div>
                  <div className="spec-item-value">{a.bathrooms} phòng</div>
                </div>
                {a.floor !== null && a.floor !== undefined && (
                  <div className="spec-item">
                    <div className="spec-item-label">Tầng</div>
                    <div className="spec-item-value">{a.floor}</div>
                  </div>
                )}
                <div className="spec-item">
                  <div className="spec-item-label">Nội thất</div>
                  <div className="spec-item-value">
                    {formatFurnishedLabel(a.furnished)}
                  </div>
                </div>
                {a.building && (
                  <div className="spec-item">
                    <div className="spec-item-label">Toà nhà</div>
                    <div className="spec-item-value">{a.building}</div>
                  </div>
                )}
                <div className="spec-item">
                  <div className="spec-item-label">Khu vực</div>
                  <div className="spec-item-value">{a.district_name}</div>
                </div>
                {a.available_from && (
                  <div className="spec-item">
                    <div className="spec-item-label">Sẵn sàng từ</div>
                    <div className="spec-item-value">{formatDate(a.available_from)}</div>
                  </div>
                )}
                <div className="spec-item">
                  <div className="spec-item-label">Thuê tối thiểu</div>
                  <div className="spec-item-value">{a.min_lease_months} tháng</div>
                </div>
              </div>

              {a.amenities && a.amenities.length > 0 && (
                <>
                  <h3 style={{ marginTop: 48 }}>Tiện ích</h3>
                  <div className="divider" />
                  <div className="amenity-grid">
                    {a.amenities.map((am, i) => (
                      <div key={i} className="amenity-item">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                          <path d="m9 11 3 3L22 4" />
                          <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
                        </svg>
                        {am}
                      </div>
                    ))}
                  </div>
                </>
              )}

              <h3 style={{ marginTop: 48 }}>Chi phí thuê</h3>
              <div className="divider" />
              <div
                style={{
                  background: "var(--cream-100)",
                  borderRadius: "var(--r-md)",
                  padding: 24,
                  border: "1px solid var(--line-soft)",
                  display: "grid",
                  gap: 16,
                }}
              >
                <Row label="Giá thuê / tháng" value={formatPriceFull(a.price_monthly)} highlight />
                <Row
                  label={`Đặt cọc (${a.deposit_months} tháng)`}
                  value={formatPriceFull(a.price_monthly * a.deposit_months)}
                />
                {a.service_fee > 0 && (
                  <Row
                    label="Phí quản lý / tháng"
                    value={formatPriceFull(a.service_fee)}
                  />
                )}
                {a.electricity_rate > 0 && (
                  <Row
                    label="Điện"
                    value={`${formatPrice(a.electricity_rate)}/kWh`}
                  />
                )}
                {a.water_rate > 0 && (
                  <Row label="Nước" value={`${formatPrice(a.water_rate)}/m³`} />
                )}
                <Row
                  label="Cam kết thuê tối thiểu"
                  value={`${a.min_lease_months} tháng`}
                />
              </div>
              <p style={{ fontSize: 13, color: "var(--text-soft)", marginTop: 12 }}>
                * Mọi điều khoản đều minh bạch, ghi rõ trong hợp đồng. HOMI không
                thu phí môi giới ẩn từ khách thuê.
              </p>
            </div>

            {/* Side */}
            <aside className="detail-side">
              <span className="eyebrow">Liên hệ thuê căn này</span>
              <div className="detail-price" style={{ marginTop: 14 }}>
                {formatPriceMonthly(a.price_monthly)}
              </div>
              <div style={{ fontSize: 13, color: "var(--text-soft)", marginTop: 4 }}>
                Cọc {a.deposit_months} tháng · Thuê tối thiểu {a.min_lease_months} tháng
              </div>

              <div style={{ display: "grid", gap: 10, marginTop: 24 }}>
                <a
                  href={zalo}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="btn btn-accent"
                  style={{ justifyContent: "center" }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2C6.48 2 2 6.03 2 11c0 2.53 1.17 4.81 3.06 6.45L4 22l4.74-1.95C9.74 20.55 10.86 21 12 21c5.52 0 10-4.03 10-10S17.52 2 12 2Z" />
                  </svg>
                  Nhắn Zalo về căn này
                </a>
                {phone && (
                  <a
                    href={`tel:${phone}`}
                    className="btn btn-primary"
                    style={{ justifyContent: "center" }}
                  >
                    Gọi: {phone}
                  </a>
                )}
                <Link
                  href="/can-ho"
                  className="btn btn-ghost"
                  style={{ justifyContent: "center" }}
                >
                  Xem căn hộ khác
                </Link>
              </div>

              <div className="divider" />

              <div style={{ display: "grid", gap: 10, fontSize: 14 }}>
                <RowSmall label="Khu vực" value={a.district_name || "—"} />
                <RowSmall label="Diện tích" value={formatArea(a.area_m2)} />
                <RowSmall label="Số phòng" value={`${a.bedrooms} PN · ${a.bathrooms} WC`} />
                <RowSmall label="Nội thất" value={formatFurnishedLabel(a.furnished)} />
                {a.floor !== null && a.floor !== undefined && (
                  <RowSmall label="Tầng" value={String(a.floor)} />
                )}
              </div>

              <div className="divider" />
              <p style={{ fontSize: 12.5, color: "var(--text-soft)", lineHeight: 1.6 }}>
                Khi liên hệ, hãy gửi mã căn:&nbsp;
                <strong style={{ color: "var(--sage-700)", fontWeight: 700 }}>
                  HOMI-{a.id.toString().padStart(4, "0")}
                </strong>
              </p>
            </aside>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section" style={{ paddingTop: 48 }}>
          <div className="container">
            <div className="section-head">
              <div>
                <span className="eyebrow">Bạn có thể quan tâm</span>
                <h2 style={{ marginTop: 14 }}>Các căn tương tự cùng khu vực</h2>
              </div>
              <Link href={`/khu-vuc/${a.district_slug}`} className="btn btn-ghost">
                Xem tất cả {a.district_name} →
              </Link>
            </div>
            <div
              className="grid"
              style={{ gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))" }}
            >
              {related.map((r) => (
                <ApartmentCard key={r.id} apartment={r} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}

function Row({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "baseline",
        gap: 16,
        paddingBottom: 12,
        borderBottom: "1px dashed var(--line)",
      }}
    >
      <span style={{ color: "var(--text-soft)", fontSize: 14 }}>{label}</span>
      <strong
        className="num"
        style={{
          fontSize: highlight ? 20 : 15,
          color: highlight ? "var(--sage-800)" : "var(--ink-900)",
          fontFamily: highlight ? "var(--font-display), serif" : "inherit",
          fontWeight: 600,
          letterSpacing: highlight ? "-0.015em" : "-0.005em",
        }}
      >
        {value}
      </strong>
    </div>
  );
}

function RowSmall({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between" }}>
      <span style={{ color: "var(--text-soft)" }}>{label}</span>
      <span style={{ fontWeight: 600 }}>{value}</span>
    </div>
  );
}
