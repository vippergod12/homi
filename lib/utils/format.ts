export function formatPrice(value: number | null | undefined): string {
  if (!value) return "Liên hệ";
  if (value >= 1_000_000) {
    const mil = value / 1_000_000;
    if (mil >= 100) return `${Math.round(mil)} triệu`;
    return `${mil.toFixed(mil >= 10 ? 0 : 1).replace(".", ",")} triệu`;
  }
  return new Intl.NumberFormat("vi-VN").format(value) + " đ";
}

export function formatPriceFull(value: number | null | undefined): string {
  if (!value && value !== 0) return "Liên hệ";
  return new Intl.NumberFormat("vi-VN").format(value) + " đ";
}

export function formatPriceMonthly(value: number | null | undefined): string {
  if (!value) return "Liên hệ";
  return formatPrice(value) + "/tháng";
}

export function formatArea(m2: number | null | undefined): string {
  if (!m2) return "—";
  return `${m2} m²`;
}

export function formatTypeLabel(type: string | null | undefined): string {
  switch ((type || "").toLowerCase()) {
    case "studio":
      return "Studio";
    case "1pn":
      return "1 phòng ngủ";
    case "2pn":
      return "2 phòng ngủ";
    case "3pn":
      return "3 phòng ngủ";
    case "duplex":
      return "Duplex";
    case "penthouse":
      return "Penthouse";
    case "officetel":
      return "Officetel";
    default:
      return "Căn hộ";
  }
}

export function formatTypeShort(type: string | null | undefined): string {
  switch ((type || "").toLowerCase()) {
    case "studio":
      return "Studio";
    case "1pn":
      return "1PN";
    case "2pn":
      return "2PN";
    case "3pn":
      return "3PN";
    case "duplex":
      return "Duplex";
    case "penthouse":
      return "Penthouse";
    case "officetel":
      return "Officetel";
    default:
      return "—";
  }
}

export function formatFurnishedLabel(level: string | null | undefined): string {
  switch ((level || "").toLowerCase()) {
    case "full":
      return "Full nội thất";
    case "basic":
      return "Nội thất cơ bản";
    case "empty":
      return "Không nội thất";
    default:
      return "—";
  }
}

export function formatStatusLabel(status: string | null | undefined): string {
  switch ((status || "").toLowerCase()) {
    case "available":
      return "Đang cho thuê";
    case "rented":
      return "Đã có khách";
    case "maintenance":
      return "Đang bảo trì";
    default:
      return "—";
  }
}

export function formatDate(input: string | Date | null | undefined): string {
  if (!input) return "—";
  const d = typeof input === "string" ? new Date(input) : input;
  if (isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(d);
}
