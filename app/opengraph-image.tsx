import { ImageResponse } from "next/og";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/seo/siteConfig";

export const runtime = "edge";
export const alt = `${SITE_NAME} — ${SITE_TAGLINE}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "linear-gradient(135deg, #43562d 0%, #1a2419 60%, #794022 100%)",
          color: "#fefcf7",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "70px 80px",
          fontFamily: "Georgia, serif",
          position: "relative",
        }}
      >
        {/* Decorative blobs */}
        <div
          style={{
            position: "absolute",
            top: -120,
            right: -120,
            width: 380,
            height: 380,
            borderRadius: "50%",
            background: "rgba(187, 106, 58, 0.35)",
            filter: "blur(40px)",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: -160,
            left: -100,
            width: 400,
            height: 400,
            borderRadius: "50%",
            background: "rgba(133, 158, 99, 0.28)",
            filter: "blur(50px)",
            display: "flex",
          }}
        />

        {/* Top brand row */}
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 16,
              background: "#bb6a3a",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 36,
              fontWeight: 700,
              color: "#fefcf7",
            }}
          >
            H
          </div>
          <span
            style={{
              fontSize: 32,
              fontWeight: 600,
              letterSpacing: "-0.02em",
              color: "#fefcf7",
            }}
          >
            {SITE_NAME}
          </span>
        </div>

        {/* Headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16, position: "relative" }}>
          <span
            style={{
              fontSize: 18,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: "rgba(254, 252, 247, 0.72)",
              fontFamily: "Helvetica, Arial, sans-serif",
            }}
          >
            Cho thuê căn hộ chung cư cao cấp · TP.HCM
          </span>
          <h1
            style={{
              fontSize: 84,
              fontWeight: 600,
              lineHeight: 1.05,
              margin: 0,
              letterSpacing: "-0.02em",
              maxWidth: 920,
              color: "#fefcf7",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <span>Tìm ngôi nhà đúng</span>
            <span style={{ color: "#e0a075", fontStyle: "italic" }}>phong cách của bạn.</span>
          </h1>
        </div>

        {/* Footer info */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(254,252,247,0.18)",
            paddingTop: 26,
            fontFamily: "Helvetica, Arial, sans-serif",
            fontSize: 22,
            color: "rgba(254,252,247,0.85)",
          }}
        >
          <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
            500+ căn hộ · 12 khu vực · 4.9★
          </span>
          <span style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 600 }}>
            homi.vn
          </span>
        </div>
      </div>
    ),
    { ...size }
  );
}
