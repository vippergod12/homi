"use client";

import { useEffect, useMemo, useState } from "react";
import {
  apiCreateDistrict,
  apiDeleteDistrict,
  apiGetDistricts,
  apiUpdateDistrict,
} from "@/lib/api-client";
import type { District } from "@/lib/types";
import Modal from "@/components/Modal";
import Pagination from "@/components/Pagination";
import RowMenu from "@/components/RowMenu";
import { slugify } from "@/lib/utils/slug";

const PAGE_SIZE = 10;

export default function AdminDistrictsPage() {
  const [list, setList] = useState<District[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<District> | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const load = () =>
    apiGetDistricts()
      .then(setList)
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const openNew = () =>
    setEditing({
      name: "",
      slug: "",
      city: "TP.HCM",
      description: "",
      image: "",
      sort_order: list.length + 1,
    });

  const close = () => {
    setEditing(null);
    setError(null);
  };

  const submit = async () => {
    if (!editing) return;
    setSaving(true);
    setError(null);
    try {
      const payload: Partial<District> = {
        ...editing,
        slug: editing.slug || slugify(editing.name || ""),
      };
      if (editing.id) {
        await apiUpdateDistrict(editing.id, payload);
      } else {
        await apiCreateDistrict(payload);
      }
      close();
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Có lỗi xảy ra");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (d: District) => {
    if (
      !confirm(
        `Xoá khu vực "${d.name}"? Toàn bộ căn hộ thuộc khu này cũng sẽ bị xoá.`
      )
    )
      return;
    await apiDeleteDistrict(d.id);
    await load();
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.slug.toLowerCase().includes(q) ||
        (d.description || "").toLowerCase().includes(q)
    );
  }, [list, search]);

  useEffect(() => {
    setPage(1);
  }, [search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  return (
    <>
      <div className="admin-header">
        <div>
          <h1>Khu vực</h1>
          <p className="muted" style={{ marginTop: 6 }}>
            Tổng cộng {list.length} khu vực — đang hiển thị {filtered.length}.
          </p>
        </div>
        <button className="btn btn-primary" onClick={openNew}>
          + Khu vực mới
        </button>
      </div>

      <div className="toolbar">
        <input
          type="search"
          placeholder="Tìm theo tên, slug, mô tả..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="admin-card" style={{ padding: 0, overflow: "hidden" }}>
        {loading ? (
          <div className="loading-block">Đang tải...</div>
        ) : (
          <>
            <div className="admin-table-scroll">
              <table className="admin-table cols-districts">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Khu vực</th>
                    <th>Slug</th>
                    <th>Số căn</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {paged.map((d) => (
                    <tr key={d.id}>
                      <td className="num">{d.sort_order}</td>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
                          {d.image ? (
                            <img
                              src={d.image}
                              alt=""
                              style={{
                                width: 48,
                                height: 48,
                                borderRadius: 8,
                                objectFit: "cover",
                                flexShrink: 0,
                              }}
                            />
                          ) : (
                            <div
                              style={{
                                width: 48,
                                height: 48,
                                borderRadius: 8,
                                background: "var(--cream-200)",
                                flexShrink: 0,
                              }}
                            />
                          )}
                          <div className="cell-stack" style={{ minWidth: 0, flex: 1 }}>
                            <div style={{ fontWeight: 600 }} title={d.name}>
                              {d.name}
                            </div>
                            <div
                              style={{ fontSize: 12.5, color: "var(--text-soft)" }}
                              title={d.description || ""}
                            >
                              {d.description || (
                                <span style={{ fontStyle: "italic" }}>
                                  Chưa có mô tả
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <code style={{ fontSize: 13 }} title={`/khu-vuc/${d.slug}`}>
                          /khu-vuc/{d.slug}
                        </code>
                      </td>
                      <td className="num">{d.apartment_count ?? 0}</td>
                      <td style={{ textAlign: "right" }}>
                        <RowMenu
                          items={[
                            {
                              label: "Sửa",
                              icon: <PencilIcon />,
                              onClick: () => setEditing(d),
                            },
                            {
                              label: "Xem trên website",
                              icon: <ExternalIcon />,
                              onClick: () =>
                                window.open(`/khu-vuc/${d.slug}`, "_blank"),
                            },
                            { label: "", divider: true },
                            {
                              label: "Xoá",
                              icon: <TrashIcon />,
                              variant: "danger",
                              onClick: () => remove(d),
                            },
                          ]}
                        />
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr>
                      <td
                        colSpan={5}
                        style={{
                          textAlign: "center",
                          padding: 40,
                          color: "var(--text-soft)",
                        }}
                      >
                        {search
                          ? "Không có khu vực nào khớp tìm kiếm."
                          : "Chưa có khu vực nào."}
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
        title={editing?.id ? "Sửa khu vực" : "Khu vực mới"}
        onClose={close}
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
          <div style={{ display: "grid", gap: 16 }}>
            <div>
              <label className="label">Tên khu vực *</label>
              <input
                value={editing.name || ""}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    name: e.target.value,
                    slug: editing.id ? editing.slug : slugify(e.target.value),
                  })
                }
                placeholder="Quận 7 — Phú Mỹ Hưng"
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
                  placeholder="quan-7-phu-my-hung"
                />
              </div>
              <div>
                <label className="label">Thành phố</label>
                <input
                  value={editing.city || ""}
                  onChange={(e) => setEditing({ ...editing, city: e.target.value })}
                />
              </div>
            </div>
            <div>
              <label className="label">Mô tả ngắn</label>
              <textarea
                rows={3}
                value={editing.description || ""}
                onChange={(e) =>
                  setEditing({ ...editing, description: e.target.value })
                }
                placeholder="Vài dòng giới thiệu đặc điểm khu vực..."
              />
            </div>
            <div>
              <label className="label">URL ảnh đại diện</label>
              <input
                type="url"
                value={editing.image || ""}
                onChange={(e) => setEditing({ ...editing, image: e.target.value })}
                placeholder="https://..."
              />
              {editing.image && (
                <img
                  src={editing.image}
                  alt=""
                  style={{
                    marginTop: 10,
                    width: "100%",
                    height: 200,
                    objectFit: "cover",
                    borderRadius: 12,
                  }}
                />
              )}
            </div>
            <div>
              <label className="label">Thứ tự hiển thị</label>
              <input
                type="number"
                value={editing.sort_order ?? 0}
                onChange={(e) =>
                  setEditing({ ...editing, sort_order: Number(e.target.value) })
                }
              />
            </div>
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
