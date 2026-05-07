export const SITE_NAME =
  process.env.NEXT_PUBLIC_SITE_NAME?.trim() || "HOMI";

export const SITE_TAGLINE =
  "Căn hộ cho thuê cao cấp · Sống đúng phong cách của bạn";

export const SITE_DESCRIPTION =
  "HOMI tuyển chọn các căn hộ chung cư cao cấp cho thuê tại TP.HCM: Q.1, Q.2 Thảo Điền, Q.7 Phú Mỹ Hưng, Bình Thạnh Landmark 81, Phú Nhuận và Thủ Đức. Đầy đủ nội thất, view đẹp, an ninh 24/7. Liên hệ Zalo nhận báo giá ngay.";

export function getSiteUrl(): string {
  const env = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (env && /^https?:\/\//.test(env)) return env.replace(/\/$/, "");
  return "http://localhost:3000";
}

export const SITE_KEYWORDS = [
  "cho thuê căn hộ chung cư",
  "thuê chung cư TPHCM",
  "căn hộ cho thuê quận 1",
  "căn hộ thảo điền",
  "căn hộ phú mỹ hưng",
  "vinhomes central park cho thuê",
  "landmark 81 cho thuê",
  "căn hộ cao cấp cho thuê",
  "homi",
  "homi vn",
];
