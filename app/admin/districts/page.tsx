"use client";

import { useEffect, useState } from "react";
import {
  apiCreateDistrict,
  apiDeleteDistrict,
  apiGetDistricts,
  apiUpdateDistrict,
} from "@/lib/api-client";
import type { District } from "@/lib/types";
import Modal from "@/components/Modal";
import { slugify } from "@/lib/utils/slug";

export default function AdminDistrictsPage() {
  const [list, setList] = useState<District[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<District> | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  return (
    <>
      <div className="admin-header">
        <div>
          <h1>Khu vực</h1>
          <p className="muted" style={{ marginTop: 6 }}>
            Quản lý các khu vực hiển thị trên trang chủ và bộ lọc.
          </p>
        </div>
        <button className="btn btn-primary" onClick={openNew}>
          + Khu vực mới
        </button>
      </div>

      <div className="admin-card">
        {loading ? (
          <div className="loading-block">Đang tải...</div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Khu vực</th>
                <th>Slug</th>
                <th>Số căn</th>
                <th style={{ width: 200 }}></th>
              </tr>
            </thead>
            <tbody>
              {list.map((d) => (
                <tr key={d.id}>
                  <td>{d.sort_order}</td>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      {d.image && (
                        <img
                          src={d.image}
                          alt=""
                          style={{
                            width: 48,
                            height: 48,
                            borderRadius: 8,
                            objectFit: "cover",
                          }}
                        />
                      )}
                      <div>
                        <div style={{ fontWeight: 600 }}>{d.name}</div>
                        <div style={{ fontSize: 12.5, color: "var(--text-soft)", maxWidth: 360, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {d.description}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <code style={{ fontSize: 13 }}>/khu-vuc/{d.slug}</code>
                  </td>
                  <td>{d.apartment_count ?? 0}</td>
                  <td style={{ textAlign: "right" }}>
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => setEditing(d)}
                      style={{ marginRight: 6 }}
                    >
                      Sửa
                    </button>
                    <button
                      className="btn btn-sm"
                      style={{
                        background: "rgba(187,106,58,0.10)",
                        color: "var(--terra-700)",
                      }}
                      onClick={() => remove(d)}
                    >
                      Xoá
                    </button>
                  </td>
                </tr>
              ))}
              {list.length === 0 && (
                <tr>
                  <td colSpan={5} style={{ textAlign: "center", padding: 32, color: "var(--text-soft)" }}>
                    Chưa có khu vực nào.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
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
