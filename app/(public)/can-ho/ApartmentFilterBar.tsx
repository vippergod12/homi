"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { District } from "@/lib/types";

interface Props {
  districts: District[];
  initial: {
    district?: string;
    type?: string;
    q?: string;
    bedrooms?: string;
    minPrice?: string;
    maxPrice?: string;
    sort?: string;
  };
}

const TYPES = [
  { v: "", label: "Mọi loại" },
  { v: "studio", label: "Studio" },
  { v: "1pn", label: "1 phòng ngủ" },
  { v: "2pn", label: "2 phòng ngủ" },
  { v: "3pn", label: "3 phòng ngủ" },
  { v: "duplex", label: "Duplex" },
  { v: "penthouse", label: "Penthouse" },
  { v: "officetel", label: "Officetel" },
];

const PRICE_RANGES = [
  { label: "Mọi mức giá", min: "", max: "" },
  { label: "Dưới 10 triệu", min: "0", max: "10000000" },
  { label: "10 — 20 triệu", min: "10000000", max: "20000000" },
  { label: "20 — 35 triệu", min: "20000000", max: "35000000" },
  { label: "35 — 60 triệu", min: "35000000", max: "60000000" },
  { label: "Trên 60 triệu", min: "60000000", max: "" },
];

const SORTS = [
  { v: "newest", label: "Mới nhất" },
  { v: "price_asc", label: "Giá thấp → cao" },
  { v: "price_desc", label: "Giá cao → thấp" },
  { v: "area_desc", label: "Diện tích lớn nhất" },
];

export default function ApartmentFilterBar({ districts, initial }: Props) {
  const router = useRouter();
  const [district, setDistrict] = useState(initial.district || "");
  const [type, setType] = useState(initial.type || "");
  const [q, setQ] = useState(initial.q || "");
  const [sort, setSort] = useState(initial.sort || "newest");

  const initialPriceIdx = PRICE_RANGES.findIndex(
    (p) => p.min === (initial.minPrice || "") && p.max === (initial.maxPrice || "")
  );
  const [priceIdx, setPriceIdx] = useState(initialPriceIdx >= 0 ? initialPriceIdx : 0);

  const submit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const range = PRICE_RANGES[priceIdx];
    const params = new URLSearchParams();
    if (district) params.set("district", district);
    if (type) params.set("type", type);
    if (q.trim()) params.set("q", q.trim());
    if (range.min) params.set("minPrice", range.min);
    if (range.max) params.set("maxPrice", range.max);
    if (sort && sort !== "newest") params.set("sort", sort);
    router.push(`/can-ho${params.toString() ? "?" + params.toString() : ""}`);
  };

  return (
    <form className="search-bar" onSubmit={submit}>
      <div className="search-field">
        <label>Tìm kiếm</label>
        <input
          type="text"
          placeholder="Tên căn hộ, toà nhà, địa chỉ..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>
      <div className="search-field">
        <label>Khu vực</label>
        <select value={district} onChange={(e) => setDistrict(e.target.value)}>
          <option value="">Tất cả khu vực</option>
          {districts.map((d) => (
            <option key={d.id} value={d.slug}>
              {d.name}
            </option>
          ))}
        </select>
      </div>
      <div className="search-field">
        <label>Loại căn</label>
        <select value={type} onChange={(e) => setType(e.target.value)}>
          {TYPES.map((t) => (
            <option key={t.v} value={t.v}>
              {t.label}
            </option>
          ))}
        </select>
      </div>
      <button type="submit" className="btn btn-primary">
        Tìm căn hộ
      </button>

      <div className="search-field">
        <label>Ngân sách</label>
        <select
          value={priceIdx}
          onChange={(e) => setPriceIdx(Number(e.target.value))}
        >
          {PRICE_RANGES.map((p, i) => (
            <option key={i} value={i}>
              {p.label}
            </option>
          ))}
        </select>
      </div>
      <div className="search-field">
        <label>Sắp xếp</label>
        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          {SORTS.map((s) => (
            <option key={s.v} value={s.v}>
              {s.label}
            </option>
          ))}
        </select>
      </div>
      <div />
      <button
        type="button"
        className="btn btn-ghost"
        onClick={() => {
          setDistrict("");
          setType("");
          setQ("");
          setPriceIdx(0);
          setSort("newest");
          router.push("/can-ho");
        }}
      >
        Xoá bộ lọc
      </button>
    </form>
  );
}
