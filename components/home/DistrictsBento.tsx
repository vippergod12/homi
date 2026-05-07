import Link from "next/link";
import Image from "next/image";
import type { District } from "@/lib/types";

interface Props {
  districts: District[];
}

const SPANS = ["span-3", "span-3", "span-4", "span-2", "span-3", "span-3"];

export default function DistrictsBento({ districts }: Props) {
  if (!districts.length) return null;

  return (
    <section className="section">
      <div className="container">
        <div className="section-head">
          <div>
            <span className="eyebrow">Khu vực nổi bật</span>
            <h2 style={{ marginTop: 14 }}>
              Sống ở khu mình thuộc về.
            </h2>
            <p>
              Mỗi quận tại Sài Gòn mang một nhịp sống riêng. HOMI chọn lọc căn hộ
              ở các khu phù hợp nhất cho từng phong cách sống — sôi động, yên
              bình, quốc tế hay sành điệu.
            </p>
          </div>
          <Link href="/can-ho" className="btn btn-ghost">
            Xem tất cả căn hộ →
          </Link>
        </div>

        <div className="bento">
          {districts.slice(0, 6).map((d, i) => (
            <Link
              key={d.id}
              href={`/khu-vuc/${d.slug}`}
              className={`bento-cell ${SPANS[i] || "span-2"}`}
              aria-label={`Căn hộ cho thuê tại ${d.name}`}
            >
              {d.image && (
                <Image
                  src={d.image}
                  alt={`Căn hộ cho thuê tại ${d.name}`}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  loading="lazy"
                  style={{ objectFit: "cover" }}
                />
              )}
              {!!d.apartment_count && (
                <span className="bento-tag">{d.apartment_count} căn</span>
              )}
              <div className="bento-cell-content">
                <h3>{d.name}</h3>
                {d.description && <p>{d.description}</p>}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
