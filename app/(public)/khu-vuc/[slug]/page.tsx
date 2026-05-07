import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  getAllDistrictSlugs,
  getApartments,
  getDistrict,
  getDistricts,
} from "@/lib/data";
import ApartmentCard from "@/components/ApartmentCard";
import {
  apartmentListJsonLd,
  breadcrumbJsonLd,
  placeJsonLd,
} from "@/lib/seo/jsonld";
import { getSiteUrl, SITE_NAME } from "@/lib/seo/siteConfig";

export const revalidate = 60;
export const dynamicParams = true;

export async function generateStaticParams() {
  try {
    const rows = await getAllDistrictSlugs();
    return rows.map((r) => ({ slug: r.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const d = await getDistrict(params.slug);
  if (!d) return { title: "Khu vực không tồn tại" };
  return {
    title: `Căn hộ cho thuê ${d.name}`,
    description:
      d.description ||
      `Toàn bộ căn hộ chung cư cho thuê tại ${d.name} trên ${SITE_NAME}. Đầy đủ nội thất, ảnh thật, giá rõ ràng.`,
    alternates: { canonical: `/khu-vuc/${d.slug}` },
    openGraph: {
      title: `Căn hộ cho thuê ${d.name} — ${SITE_NAME}`,
      description: d.description || "",
      images: d.image ? [d.image] : undefined,
      url: `${getSiteUrl()}/khu-vuc/${d.slug}`,
    },
  };
}

export default async function DistrictPage({
  params,
}: {
  params: { slug: string };
}) {
  const d = await getDistrict(params.slug);
  if (!d) notFound();

  const [apartments, allDistricts] = await Promise.all([
    getApartments({ district: d.slug, limit: 100 }),
    getDistricts(),
  ]);

  const otherDistricts = allDistricts.filter((x) => x.id !== d.id);

  const base = getSiteUrl();
  const breadcrumb = breadcrumbJsonLd([
    { name: "Trang chủ", url: base },
    { name: "Căn hộ", url: `${base}/can-ho` },
    { name: d.name, url: `${base}/khu-vuc/${d.slug}` },
  ]);
  const place = placeJsonLd(d, apartments.length);
  const itemList = apartmentListJsonLd(
    apartments,
    `${base}/khu-vuc/${d.slug}`,
    `Căn hộ cho thuê tại ${d.name}`
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(place) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemList) }}
      />

      {/* Header banner */}
      <section
        style={{
          position: "relative",
          padding: "120px 0 96px",
          overflow: "hidden",
          color: "var(--cream-50)",
          background: "var(--ink-900)",
        }}
      >
        {d.image && (
          <Image
            src={d.image}
            alt={`Căn hộ cho thuê tại ${d.name}`}
            fill
            sizes="100vw"
            priority
            fetchPriority="high"
            style={{
              objectFit: "cover",
              opacity: 0.45,
            }}
          />
        )}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(120deg, rgba(26,36,25,0.85) 0%, rgba(26,36,25,0.55) 70%)",
          }}
        />
        <div className="container" style={{ position: "relative" }}>
          <div className="breadcrumb" style={{ color: "rgba(250,245,233,0.65)" }}>
            <Link href="/" style={{ color: "rgba(250,245,233,0.85)" }}>
              Trang chủ
            </Link>
            <span className="breadcrumb-sep">/</span>
            <Link href="/can-ho" style={{ color: "rgba(250,245,233,0.85)" }}>
              Căn hộ
            </Link>
            <span className="breadcrumb-sep">/</span>
            <span style={{ color: "var(--cream-50)", fontWeight: 600 }}>{d.name}</span>
          </div>

          <span className="eyebrow" style={{ color: "var(--terra-300)", marginTop: 24, display: "inline-flex" }}>
            Khu vực · {d.city || "TP.HCM"}
          </span>
          <h1
            style={{
              color: "var(--cream-50)",
              fontSize: "clamp(2.4rem, 5vw, 4.4rem)",
              maxWidth: 900,
              marginTop: 14,
              lineHeight: 1.05,
            }}
          >
            Căn hộ cho thuê tại{" "}
            <span style={{ color: "var(--terra-300)", fontStyle: "italic" }}>
              {d.name.split(" — ")[0]}
            </span>
          </h1>
          {d.description && (
            <p
              style={{
                color: "rgba(250,245,233,0.85)",
                fontSize: 17,
                maxWidth: 720,
                marginTop: 20,
                lineHeight: 1.7,
              }}
            >
              {d.description}
            </p>
          )}

          <div style={{ display: "flex", gap: 16, marginTop: 28, flexWrap: "wrap" }}>
            <span
              className="chip"
              style={{
                background: "rgba(250,245,233,0.15)",
                color: "var(--cream-50)",
                fontSize: 13,
              }}
            >
              {apartments.length} căn đang cho thuê
            </span>
          </div>
        </div>
      </section>

      <section className="section-tight">
        <div className="container">
          <div
            className="grid"
            style={{
              gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))",
              marginTop: 32,
            }}
          >
            {apartments.length === 0 ? (
              <div className="empty" style={{ gridColumn: "1 / -1" }}>
                <h3>Khu vực này chưa có căn nào sẵn sàng</h3>
                <p>Bạn có thể xem các khu vực khác hoặc liên hệ HOMI để được thông báo khi có căn mới.</p>
                <Link href="/can-ho" className="btn btn-primary" style={{ marginTop: 16 }}>
                  Xem tất cả khu vực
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

      {otherDistricts.length > 0 && (
        <section className="section" style={{ background: "var(--cream-100)" }}>
          <div className="container">
            <div className="section-head">
              <div>
                <span className="eyebrow">Khám phá khu khác</span>
                <h2 style={{ marginTop: 14 }}>
                  Còn nhiều khu vực thú vị khác đang chờ bạn.
                </h2>
              </div>
            </div>
            <div className="bento">
              {otherDistricts.slice(0, 6).map((od, i) => (
                <Link
                  key={od.id}
                  href={`/khu-vuc/${od.slug}`}
                  className={`bento-cell ${["span-2", "span-2", "span-2", "span-3", "span-3"][i] || "span-2"}`}
                  aria-label={`Căn hộ cho thuê tại ${od.name}`}
                >
                  {od.image && (
                    <Image
                      src={od.image}
                      alt={`Căn hộ cho thuê tại ${od.name}`}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      loading="lazy"
                      style={{ objectFit: "cover" }}
                    />
                  )}
                  <div className="bento-cell-content">
                    <h3>{od.name}</h3>
                    {od.description && <p>{od.description}</p>}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
