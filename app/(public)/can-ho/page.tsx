import type { Metadata } from "next";
import Link from "next/link";
import { getApartments, getDistricts } from "@/lib/data";
import ApartmentCard from "@/components/ApartmentCard";
import ApartmentFilterBar from "./ApartmentFilterBar";
import {
  apartmentListJsonLd,
  breadcrumbJsonLd,
  collectionPageJsonLd,
} from "@/lib/seo/jsonld";
import { getSiteUrl, SITE_NAME } from "@/lib/seo/siteConfig";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Căn hộ cho thuê",
  description:
    "Danh sách toàn bộ căn hộ chung cư cho thuê tại TP.HCM trên HOMI. Lọc theo khu vực, loại căn, ngân sách. Hình ảnh thực tế, giá rõ ràng, không phí ẩn.",
  alternates: { canonical: "/can-ho" },
  openGraph: {
    title: "Căn hộ cho thuê — HOMI",
    description:
      "Toàn bộ căn hộ chung cư cho thuê tại TP.HCM. Tuyển chọn, xác minh thực tế.",
    url: `${getSiteUrl()}/can-ho`,
  },
};

interface SearchParams {
  district?: string;
  type?: string;
  q?: string;
  bedrooms?: string;
  minPrice?: string;
  maxPrice?: string;
  sort?: string;
}

export default async function ApartmentListPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const [districts, apartments] = await Promise.all([
    getDistricts().catch(() => []),
    getApartments({
      district: searchParams.district,
      type: searchParams.type,
      q: searchParams.q,
      bedrooms: searchParams.bedrooms ? Number(searchParams.bedrooms) : undefined,
      minPrice: searchParams.minPrice ? Number(searchParams.minPrice) : undefined,
      maxPrice: searchParams.maxPrice ? Number(searchParams.maxPrice) : undefined,
      sort: (searchParams.sort as never) || "newest",
      limit: 200,
    }).catch(() => []),
  ]);

  const base = getSiteUrl();
  const breadcrumb = breadcrumbJsonLd([
    { name: "Trang chủ", url: base },
    { name: "Căn hộ cho thuê", url: `${base}/can-ho` },
  ]);
  const itemList = apartmentListJsonLd(
    apartments,
    `${base}/can-ho`,
    `Căn hộ cho thuê — ${SITE_NAME}`
  );
  const collection = collectionPageJsonLd(
    `${base}/can-ho`,
    `Căn hộ cho thuê — ${SITE_NAME}`,
    `Toàn bộ ${apartments.length} căn hộ chung cư đang cho thuê tại TP.HCM trên ${SITE_NAME}.`
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collection) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemList) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      <section style={{ background: "var(--cream-100)", padding: "48px 0 32px" }}>
        <div className="container">
          <div className="breadcrumb">
            <Link href="/">Trang chủ</Link>
            <span className="breadcrumb-sep">/</span>
            <span className="breadcrumb-current">Căn hộ cho thuê</span>
          </div>
          <div style={{ marginTop: 24, display: "flex", justifyContent: "space-between", flexWrap: "wrap", alignItems: "end", gap: 16 }}>
            <div>
              <span className="eyebrow">Tất cả căn hộ — {SITE_NAME}</span>
              <h1 style={{ marginTop: 14, fontSize: "clamp(2rem, 3.6vw, 3rem)" }}>
                {apartments.length} căn đang sẵn sàng đón chủ mới.
              </h1>
            </div>
            <p className="muted" style={{ maxWidth: 420, lineHeight: 1.6 }}>
              Bạn có thể lọc theo khu vực, ngân sách, số phòng ngủ. Tất cả ảnh đều
              chụp trực tiếp tại căn hộ — đúng 100% với thực tế.
            </p>
          </div>
        </div>
      </section>

      <section className="section-tight">
        <div className="container">
          <ApartmentFilterBar districts={districts} initial={searchParams} />

          <div
            className="grid"
            style={{
              gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))",
              marginTop: 28,
            }}
          >
            {apartments.length === 0 ? (
              <div className="empty" style={{ gridColumn: "1 / -1" }}>
                <h3>Không tìm thấy căn hộ phù hợp</h3>
                <p>Thử bỏ bớt một bộ lọc — hoặc liên hệ Zalo để được tư vấn riêng.</p>
                <Link href="/can-ho" className="btn btn-primary" style={{ marginTop: 16 }}>
                  Xoá bộ lọc
                </Link>
              </div>
            ) : (
              apartments.map((a, i) => (
                <ApartmentCard key={a.id} apartment={a} priority={i < 3} />
              ))
            )}
          </div>
        </div>
      </section>
    </>
  );
}
