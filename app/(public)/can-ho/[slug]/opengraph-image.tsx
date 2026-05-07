import { ImageResponse } from "next/og";
import { getApartment } from "@/lib/data";
import { pickHero } from "@/lib/utils/image";
import {
  formatArea,
  formatPriceMonthly,
  formatTypeLabel,
} from "@/lib/utils/format";
import { SITE_NAME } from "@/lib/seo/siteConfig";

export const runtime = "nodejs"; // dùng nodejs vì DB query
export const revalidate = 60;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Căn hộ cho thuê";

export default async function ApartmentOgImage({
  params,
}: {
  params: { slug: string };
}) {
  let a = null;
  try {
    a = await getApartment(params.slug);
  } catch {
    a = null;
  }

  const heroImg =
    a && (pickHero(a.hero_image, a.images) || a.images?.[0]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          fontFamily: "Helvetica, Arial, sans-serif",
          background: "#1a2419",
          color: "#fefcf7",
          position: "relative",
        }}
      >
        {/* Background image */}
        {heroImg && (
          // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
          <img
            src={heroImg}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              filter: "saturate(1.05)",
            }}
          />
        )}
        {/* Overlay */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(120deg, rgba(26,36,25,0.88) 0%, rgba(26,36,25,0.55) 55%, rgba(26,36,25,0.92) 100%)",
            display: "flex",
          }}
        />

        {/* Content */}
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "60px 70px",
            width: "100%",
            height: "100%",
          }}
        >
          {/* Top: brand */}
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div
              style={{
                width: 56,
                height: 56,
                background: "#bb6a3a",
                borderRadius: 14,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 30,
                fontWeight: 700,
              }}
            >
              H
            </div>
            <span style={{ fontSize: 26, fontWeight: 600 }}>{SITE_NAME}</span>
            {a?.district_name && (
              <span
                style={{
                  marginLeft: 12,
                  padding: "8px 16px",
                  background: "rgba(187, 106, 58, 0.85)",
                  borderRadius: 999,
                  fontSize: 20,
                  fontWeight: 600,
                }}
              >
                {a.district_name}
              </span>
            )}
          </div>

          {/* Title + meta */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 18,
              maxWidth: 980,
            }}
          >
            <span
              style={{
                fontSize: 18,
                textTransform: "uppercase",
                letterSpacing: "0.16em",
                color: "rgba(254,252,247,0.8)",
              }}
            >
              {a ? formatTypeLabel(a.type) : "Căn hộ cho thuê"} ·{" "}
              {a?.area_m2 ? formatArea(a.area_m2) : "Cao cấp"}
            </span>
            <h1
              style={{
                fontSize: 64,
                fontWeight: 600,
                lineHeight: 1.08,
                margin: 0,
                letterSpacing: "-0.02em",
                fontFamily: "Georgia, serif",
                display: "flex",
              }}
            >
              {a?.name || "Căn hộ chung cư cho thuê — HOMI"}
            </h1>
            {a?.short_description && (
              <p
                style={{
                  fontSize: 24,
                  lineHeight: 1.45,
                  margin: 0,
                  color: "rgba(254, 252, 247, 0.86)",
                  display: "flex",
                }}
              >
                {a.short_description.length > 130
                  ? a.short_description.slice(0, 127) + "..."
                  : a.short_description}
              </p>
            )}
          </div>

          {/* Footer: price + meta */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-end",
              borderTop: "1px solid rgba(254,252,247,0.2)",
              paddingTop: 22,
            }}
          >
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: 16, color: "rgba(254,252,247,0.7)" }}>
                Giá thuê
              </span>
              <span
                style={{
                  fontSize: 44,
                  fontWeight: 700,
                  fontFamily: "Georgia, serif",
                  color: "#e0a075",
                }}
              >
                {a ? formatPriceMonthly(a.price_monthly) : "Liên hệ"}
              </span>
            </div>
            <span
              style={{
                fontSize: 22,
                fontWeight: 600,
                color: "rgba(254,252,247,0.85)",
              }}
            >
              homi.vn/can-ho/{params.slug}
            </span>
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
