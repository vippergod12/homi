import Link from "next/link";
import type { Apartment } from "@/lib/types";
import ApartmentCard from "@/components/ApartmentCard";

interface Props {
  apartments: Apartment[];
  title?: string;
  subtitle?: string;
  eyebrow?: string;
}

export default function FeaturedApartments({
  apartments,
  title = "Căn hộ được yêu thích",
  subtitle = "Những căn được khách book nhanh nhất tháng này — full nội thất, view đẹp, sẵn sàng dọn vào.",
  eyebrow = "Bộ sưu tập tuyển chọn",
}: Props) {
  if (!apartments.length) return null;
  return (
    <section className="section" style={{ paddingTop: 0 }}>
      <div className="container">
        <div className="section-head">
          <div>
            <span className="eyebrow">{eyebrow}</span>
            <h2 style={{ marginTop: 14 }}>{title}</h2>
            <p>{subtitle}</p>
          </div>
          <Link href="/can-ho" className="btn btn-outline">
            Xem tất cả →
          </Link>
        </div>

        <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))" }}>
          {apartments.slice(0, 8).map((a) => (
            <ApartmentCard key={a.id} apartment={a} />
          ))}
        </div>
      </div>
    </section>
  );
}
