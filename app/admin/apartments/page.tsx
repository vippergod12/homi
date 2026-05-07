"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  apiCreateApartment,
  apiDeleteApartment,
  apiGetApartments,
  apiGetDistricts,
  apiUpdateApartment,
} from "@/lib/api-client";
import type { Apartment, ApartmentStatus, ApartmentType, District } from "@/lib/types";
import Modal from "@/components/Modal";
import ImagePicker from "@/components/ImagePicker";
import TagsInput from "@/components/TagsInput";
import Pagination from "@/components/Pagination";
import RowMenu from "@/components/RowMenu";
import RichTextEditor from "@/components/RichTextEditor";
import Switch from "@/components/Switch";

const PAGE_SIZE = 10;
import { slugify } from "@/lib/utils/slug";
import { formatPriceMonthly, formatTypeShort } from "@/lib/utils/format";

const TYPES: { v: ApartmentType; label: string }[] = [
  { v: "studio", label: "Studio" },
  { v: "1pn", label: "1 phòng ngủ" },
  { v: "2pn", label: "2 phòng ngủ" },
  { v: "3pn", label: "3 phòng ngủ" },
  { v: "duplex", label: "Duplex" },
  { v: "penthouse", label: "Penthouse" },
  { v: "officetel", label: "Officetel" },
];

const FURNISHED = [
  { v: "full", label: "Full nội thất" },
  { v: "basic", label: "Nội thất cơ bản" },
  { v: "empty", label: "Không nội thất" },
];

const STATUS = [
  { v: "available", label: "Đang cho thuê" },
  { v: "rented", label: "Đã có khách" },
  { v: "maintenance", label: "Bảo trì" },
];

const AMENITY_SUGGESTIONS = [
  "Hồ bơi",
  "Hồ bơi vô cực",
  "Gym 5 sao",
  "Sauna",
  "Spa",
  "Sân tennis",
  "Sân chơi trẻ em",
  "BBQ rooftop",
  "Sky lounge",
  "Concierge 24/7",
  "Bảo vệ 24/7",
  "Hầm xe rộng",
  "Hầm xe máy lạnh",
  "Cafe sảnh",
  "Vincom mall",
  "Crescent Mall",
  "Lotte Mart",
  "BIS school nội khu",
  "Trường mầm non",
  "Park cảnh quan",
  "Vườn trên không",
  "Bến du thuyền",
];

function emptyApartment(): Partial<Apartment> {
  return {
    name: "",
    slug: "",
    type: "2pn",
    bedrooms: 2,
    bathrooms: 2,
    area_m2: 70,
    floor: undefined,
    furnished: "full",
    price_monthly: 15000000,
    deposit_months: 2,
    service_fee: 0,
    electricity_rate: 0,
    water_rate: 0,
    min_lease_months: 6,
    amenities: [],
    images: [],
    status: "available",
    is_featured: false,
    is_hero: false,
  };
}

export default function AdminApartmentsPage() {
  const sp = useSearchParams();
  const [list, setList] = useState<Apartment[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<Apartment> | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filterDistrict, setFilterDistrict] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [page, setPage] = useState(1);
  const [togglingId, setTogglingId] = useState<number | null>(null);

  const reload = async () => {
    setLoading(true);
    const [a, d] = await Promise.all([
      apiGetApartments({ limit: 200, status: "available" as never }),
      apiGetDistricts(),
    ]);
    // Get all (not just available) for admin
    const all = await apiGetApartments({ limit: 200 });
    setList(all);
    setDistricts(d);
    setLoading(false);
  };

  useEffect(() => {
    reload();
  }, []);

  useEffect(() => {
    if (sp.get("new") === "1") {
      setEditing(emptyApartment());
    }
  }, [sp]);

  const filtered = useMemo(() => {
    return list.filter((a) => {
      if (filterDistrict && a.district_slug !== filterDistrict) return false;
      if (filterStatus && a.status !== filterStatus) return false;
      if (search) {
        const q = search.toLowerCase();
        if (
          !a.name.toLowerCase().includes(q) &&
          !(a.building || "").toLowerCase().includes(q) &&
          !(a.address || "").toLowerCase().includes(q)
        )
          return false;
      }
      return true;
    });
  }, [list, search, filterDistrict, filterStatus]);

  // Reset trang khi đổi filter / search
  useEffect(() => {
    setPage(1);
  }, [search, filterDistrict, filterStatus]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const close = () => {
    setEditing(null);
    setError(null);
  };

  const submit = async () => {
    if (!editing) return;
    setSaving(true);
    setError(null);
    try {
      const payload: Partial<Apartment> = {
        ...editing,
        slug: editing.slug || slugify(editing.name || ""),
      };
      if (!payload.name?.trim()) throw new Error("Tên căn hộ là bắt buộc");
      if (!payload.district_id) throw new Error("Vui lòng chọn khu vực");
      if (!payload.price_monthly || payload.price_monthly <= 0)
        throw new Error("Giá thuê phải > 0");

      if (editing.id) {
        await apiUpdateApartment(editing.id, payload);
      } else {
        await apiCreateApartment(payload);
      }
      close();
      await reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Có lỗi xảy ra");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (a: Apartment) => {
    if (!confirm(`Xoá căn "${a.name}"? Hành động này không thể hoàn tác.`)) return;
    await apiDeleteApartment(a.id);
    await reload();
  };

  // Toggle nhanh: available ↔ rented. Dùng optimistic update.
  // Maintenance phải vào form sửa để đổi (giữ nguyên semantic 3 trạng thái).
  const toggleStatus = async (a: Apartment) => {
    if (a.status === "maintenance") return;
    const newStatus: ApartmentStatus =
      a.status === "available" ? "rented" : "available";
    const prevStatus = a.status;
    setTogglingId(a.id);
    setList((prev) =>
      prev.map((x) => (x.id === a.id ? { ...x, status: newStatus } : x))
    );
    try {
      await apiUpdateApartment(a.id, { status: newStatus });
    } catch (e) {
      setList((prev) =>
        prev.map((x) => (x.id === a.id ? { ...x, status: prevStatus } : x))
      );
      alert(
        e instanceof Error ? e.message : "Không cập nhật được trạng thái"
      );
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <>
      <div className="admin-header">
        <div>
          <h1>Căn hộ</h1>
          <p className="muted" style={{ marginTop: 6 }}>
            Tổng cộng {list.length} căn — đang hiển thị {filtered.length}.
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setEditing(emptyApartment())}>
          + Căn hộ mới
        </button>
      </div>

      <div className="toolbar">
        <input
          type="search"
          placeholder="Tìm theo tên, toà nhà, địa chỉ..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={filterDistrict} onChange={(e) => setFilterDistrict(e.target.value)} style={{ maxWidth: 220 }}>
          <option value="">Mọi khu vực</option>
          {districts.map((d) => (
            <option key={d.id} value={d.slug}>
              {d.name}
            </option>
          ))}
        </select>
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} style={{ maxWidth: 200 }}>
          <option value="">Mọi trạng thái</option>
          {STATUS.map((s) => (
            <option key={s.v} value={s.v}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      <div className="admin-card" style={{ padding: 0, overflow: "hidden" }}>
        {loading ? (
          <div className="loading-block">Đang tải...</div>
        ) : (
          <>
          <div className="admin-table-scroll">
            <table className="admin-table cols-apartments">
              <thead>
                <tr>
                  <th>Căn hộ</th>
                  <th>Khu vực</th>
                  <th>Loại</th>
                  <th>Giá / tháng</th>
                  <th>Trạng thái</th>
                  <th>★</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {paged.map((a) => (
                  <tr key={a.id}>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
                        {a.hero_image || a.images[0] ? (
                          <img
                            src={a.hero_image || a.images[0]}
                            alt=""
                            style={{ width: 56, height: 56, borderRadius: 8, objectFit: "cover", flexShrink: 0 }}
                          />
                        ) : (
                          <div
                            style={{
                              width: 56,
                              height: 56,
                              borderRadius: 8,
                              background: "var(--cream-200)",
                              flexShrink: 0,
                            }}
                          />
                        )}
                        <div className="cell-stack" style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ fontWeight: 600 }} title={a.name}>{a.name}</div>
                          <div style={{ fontSize: 12.5, color: "var(--text-soft)" }} title={`/can-ho/${a.slug}`}>
                            /can-ho/{a.slug}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td title={a.district_name || ""}>{a.district_name}</td>
                    <td>{formatTypeShort(a.type)}</td>
                    <td>{formatPriceMonthly(a.price_monthly)}</td>
                    <td>
                      <div className="status-toggle">
                        <Switch
                          size="sm"
                          checked={a.status === "available"}
                          disabled={
                            a.status === "maintenance" || togglingId === a.id
                          }
                          onChange={() => toggleStatus(a)}
                          ariaLabel={
                            a.status === "available"
                              ? "Còn phòng — bấm để đóng (đã cho thuê)"
                              : "Đã cho thuê — bấm để mở (còn phòng)"
                          }
                        />
                        <span className={`status-label status-label--${a.status}`}>
                          {a.status === "available"
                            ? "Còn phòng"
                            : a.status === "rented"
                            ? "Đã cho thuê"
                            : "Bảo trì"}
                        </span>
                      </div>
                    </td>
                    <td>
                      {a.is_featured && <span title="Nổi bật" style={{ color: "var(--terra-500)" }}>★</span>}
                      {a.is_hero && <span title="Hero" style={{ color: "var(--sage-700)", marginLeft: 4 }}>◆</span>}
                    </td>
                    <td style={{ textAlign: "right" }}>
                      <RowMenu
                        items={[
                          {
                            label: "Sửa",
                            icon: <PencilIcon />,
                            onClick: () => setEditing(a),
                          },
                          {
                            label: "Xem trên website",
                            icon: <ExternalIcon />,
                            onClick: () =>
                              window.open(`/can-ho/${a.slug}`, "_blank"),
                          },
                          { label: "", divider: true },
                          {
                            label: "Xoá",
                            icon: <TrashIcon />,
                            variant: "danger",
                            onClick: () => remove(a),
                          },
                        ]}
                      />
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={7} style={{ textAlign: "center", padding: 40, color: "var(--text-soft)" }}>
                      Không có căn nào khớp bộ lọc.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            onChange={setPage}
            totalItems={filtered.length}
            pageSize={PAGE_SIZE}
          />
          </>
        )}
      </div>

      <Modal
        open={!!editing}
        title={editing?.id ? "Sửa căn hộ" : "Căn hộ mới"}
        onClose={close}
        size="lg"
        footer={
          <>
            <button className="btn btn-ghost" onClick={close} disabled={saving}>
              Huỷ
            </button>
            <button className="btn btn-primary" onClick={submit} disabled={saving}>
              {saving ? "Đang lưu..." : "Lưu"}
            </button>
          </>
        }
      >
        {editing && (
          <div style={{ display: "grid", gap: 18 }}>
            <Section title="Thông tin chính">
              <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 12 }}>
                <div>
                  <label className="label">Tên căn hộ *</label>
                  <input
                    value={editing.name || ""}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        name: e.target.value,
                        slug: editing.id ? editing.slug : slugify(e.target.value),
                      })
                    }
                    placeholder="The Marq — 2PN view Bitexco, nội thất Italy"
                  />
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 12 }}>
                  <div>
                    <label className="label">Slug (URL)</label>
                    <input
                      value={editing.slug || ""}
                      onChange={(e) =>
                        setEditing({ ...editing, slug: slugify(e.target.value) })
                      }
                      placeholder="the-marq-2pn-view-bitexco"
                    />
                  </div>
                  <div>
                    <label className="label">Khu vực *</label>
                    <select
                      value={editing.district_id ?? ""}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          district_id: e.target.value ? Number(e.target.value) : undefined,
                        })
                      }
                    >
                      <option value="">— Chọn —</option>
                      {districts.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <div>
                    <label className="label">Toà nhà / Dự án</label>
                    <input
                      value={editing.building || ""}
                      onChange={(e) => setEditing({ ...editing, building: e.target.value })}
                      placeholder="The Marq Q.1"
                    />
                  </div>
                  <div>
                    <label className="label">Loại căn</label>
                    <select
                      value={editing.type}
                      onChange={(e) =>
                        setEditing({ ...editing, type: e.target.value as ApartmentType })
                      }
                    >
                      {TYPES.map((t) => (
                        <option key={t.v} value={t.v}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="label">Địa chỉ</label>
                  <input
                    value={editing.address || ""}
                    onChange={(e) => setEditing({ ...editing, address: e.target.value })}
                    placeholder="29B Nguyễn Đình Chiểu, P. Đa Kao, Q.1"
                  />
                </div>
              </div>
            </Section>

            <Section title="Thông số">
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
                <div>
                  <label className="label">Diện tích (m²)</label>
                  <input
                    type="number"
                    value={editing.area_m2 ?? ""}
                    onChange={(e) =>
                      setEditing({ ...editing, area_m2: e.target.value ? Number(e.target.value) : null })
                    }
                  />
                </div>
                <div>
                  <label className="label">Phòng ngủ</label>
                  <input
                    type="number"
                    value={editing.bedrooms ?? 1}
                    onChange={(e) => setEditing({ ...editing, bedrooms: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <label className="label">Phòng tắm</label>
                  <input
                    type="number"
                    value={editing.bathrooms ?? 1}
                    onChange={(e) => setEditing({ ...editing, bathrooms: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <label className="label">Tầng</label>
                  <input
                    type="number"
                    value={editing.floor ?? ""}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        floor: e.target.value ? Number(e.target.value) : null,
                      })
                    }
                  />
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 12 }}>
                <div>
                  <label className="label">Nội thất</label>
                  <select
                    value={editing.furnished}
                    onChange={(e) =>
                      setEditing({ ...editing, furnished: e.target.value as never })
                    }
                  >
                    {FURNISHED.map((f) => (
                      <option key={f.v} value={f.v}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">Trạng thái</label>
                  <select
                    value={editing.status}
                    onChange={(e) =>
                      setEditing({ ...editing, status: e.target.value as never })
                    }
                  >
                    {STATUS.map((s) => (
                      <option key={s.v} value={s.v}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </Section>

            <Section title="Giá & chi phí">
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
                <div>
                  <label className="label">Giá / tháng (đ) *</label>
                  <input
                    type="number"
                    value={editing.price_monthly ?? 0}
                    onChange={(e) =>
                      setEditing({ ...editing, price_monthly: Number(e.target.value) })
                    }
                  />
                </div>
                <div>
                  <label className="label">Cọc (số tháng)</label>
                  <input
                    type="number"
                    value={editing.deposit_months ?? 2}
                    onChange={(e) =>
                      setEditing({ ...editing, deposit_months: Number(e.target.value) })
                    }
                  />
                </div>
                <div>
                  <label className="label">Phí quản lý / tháng</label>
                  <input
                    type="number"
                    value={editing.service_fee ?? 0}
                    onChange={(e) =>
                      setEditing({ ...editing, service_fee: Number(e.target.value) })
                    }
                  />
                </div>
                <div>
                  <label className="label">Điện (đ/kWh)</label>
                  <input
                    type="number"
                    value={editing.electricity_rate ?? 0}
                    onChange={(e) =>
                      setEditing({ ...editing, electricity_rate: Number(e.target.value) })
                    }
                  />
                </div>
                <div>
                  <label className="label">Nước (đ/m³)</label>
                  <input
                    type="number"
                    value={editing.water_rate ?? 0}
                    onChange={(e) =>
                      setEditing({ ...editing, water_rate: Number(e.target.value) })
                    }
                  />
                </div>
                <div>
                  <label className="label">Thuê tối thiểu (tháng)</label>
                  <input
                    type="number"
                    value={editing.min_lease_months ?? 6}
                    onChange={(e) =>
                      setEditing({ ...editing, min_lease_months: Number(e.target.value) })
                    }
                  />
                </div>
              </div>
            </Section>

            <Section title="Mô tả">
              <div>
                <label className="label">Mô tả ngắn (hiển thị thẻ tiêu đề)</label>
                <textarea
                  rows={2}
                  value={editing.short_description || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, short_description: e.target.value })
                  }
                  placeholder="Một câu mô tả ngắn gọn, hấp dẫn..."
                />
              </div>
              <div style={{ marginTop: 12 }}>
                <label className="label">Mô tả chi tiết</label>
                <RichTextEditor
                  value={editing.description || ""}
                  onChange={(html) =>
                    setEditing({ ...editing, description: html })
                  }
                  placeholder="Mô tả về căn hộ, view, nội thất, cộng đồng cư dân, tiện ích quanh khu..."
                  minHeight={240}
                />
                <p
                  style={{
                    fontSize: 12,
                    color: "var(--text-soft)",
                    marginTop: 6,
                  }}
                >
                  Hỗ trợ định dạng: in đậm, nghiêng, gạch chân, danh sách, tiêu đề, trích dẫn, liên kết...
                </p>
              </div>
            </Section>

            <Section title="Tiện ích">
              <TagsInput
                tags={editing.amenities || []}
                onChange={(t) => setEditing({ ...editing, amenities: t })}
                suggestions={AMENITY_SUGGESTIONS}
                placeholder="Gõ tiện ích và Enter (vd: Hồ bơi, Gym...)"
              />
            </Section>

            <Section title="Hình ảnh">
              <ImagePicker
                images={editing.images || []}
                onChange={(imgs) =>
                  setEditing({
                    ...editing,
                    images: imgs,
                    hero_image: imgs[0] || null,
                  })
                }
                max={12}
              />
            </Section>

            <Section title="Khác">
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div>
                  <label className="label">Sẵn sàng từ ngày</label>
                  <input
                    type="date"
                    value={editing.available_from || ""}
                    onChange={(e) =>
                      setEditing({ ...editing, available_from: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="label">SĐT liên hệ riêng (tuỳ chọn)</label>
                  <input
                    value={editing.contact_phone || ""}
                    onChange={(e) =>
                      setEditing({ ...editing, contact_phone: e.target.value })
                    }
                    placeholder="0987654321"
                  />
                </div>
              </div>
              <div style={{ display: "flex", gap: 24, marginTop: 14 }}>
                <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
                  <input
                    type="checkbox"
                    checked={!!editing.is_featured}
                    onChange={(e) =>
                      setEditing({ ...editing, is_featured: e.target.checked })
                    }
                    style={{ width: "auto" }}
                  />
                  <span style={{ fontSize: 14 }}>★ Nổi bật</span>
                </label>
                <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
                  <input
                    type="checkbox"
                    checked={!!editing.is_hero}
                    onChange={(e) =>
                      setEditing({ ...editing, is_hero: e.target.checked })
                    }
                    style={{ width: "auto" }}
                  />
                  <span style={{ fontSize: 14 }}>◆ Hero (trang chủ)</span>
                </label>
              </div>
            </Section>

            {error && (
              <div
                style={{
                  padding: 12,
                  background: "rgba(187,106,58,0.10)",
                  color: "var(--terra-700)",
                  borderRadius: 10,
                  fontSize: 13.5,
                }}
              >
                {error}
              </div>
            )}
          </div>
        )}
      </Modal>
    </>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="admin-section">
      <div className="admin-section-title">{title}</div>
      {children}
    </div>
  );
}

function PencilIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3Z" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6h14Z" />
      <path d="M10 11v6M14 11v6" />
    </svg>
  );
}

function ExternalIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M15 3h6v6M10 14 21 3M21 14v7H3V3h7" />
    </svg>
  );
}
