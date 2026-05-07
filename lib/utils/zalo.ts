export function getZaloPhone() {
  return (process.env.NEXT_PUBLIC_ZALO_PHONE || "").trim();
}

export function getZaloUrl(message?: string): string {
  const direct = process.env.NEXT_PUBLIC_ZALO_URL;
  if (direct && /^https?:\/\//.test(direct)) return direct;
  const phone = getZaloPhone();
  if (!phone) return "#";
  // zalo.me/<phone>
  const base = `https://zalo.me/${phone.replace(/^0/, "84").replace(/[^0-9]/g, "")}`;
  if (!message) return base;
  return `${base}?message=${encodeURIComponent(message)}`;
}

export function getHotline(): string {
  return (process.env.NEXT_PUBLIC_HOTLINE || process.env.NEXT_PUBLIC_ZALO_PHONE || "").trim();
}

export function getEmail(): string {
  return (process.env.NEXT_PUBLIC_EMAIL || "").trim();
}

export function getAddress(): string {
  return (process.env.NEXT_PUBLIC_ADDRESS || "").trim();
}

export function buildApartmentZaloMessage(name: string, slug: string): string {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "";
  const url = `${base}/can-ho/${slug}`;
  return `Chào shop! Mình quan tâm căn hộ "${name}" — ${url}. Cho mình hỏi thêm thông tin nhé.`;
}
