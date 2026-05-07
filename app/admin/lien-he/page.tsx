"use client";

import { useEffect, useMemo, useState } from "react";
import {
  apiDeleteContact,
  apiGetContact,
  apiListContacts,
  apiUpdateContactStatus,
  type ContactSummary,
} from "@/lib/api-client";
import type { ContactStatus, ContactSubmission } from "@/lib/types";
import Modal from "@/components/Modal";
import RowMenu from "@/components/RowMenu";
import { getZaloUrl } from "@/lib/utils/zalo";

const STATUS_TABS: Array<{ v: ContactStatus | "all"; label: string }> = [
  { v: "all", label: "Tất cả" },
  { v: "new", label: "Chưa đọc" },
  { v: "read", label: "Đã đọc" },
  { v: "replied", label: "Đã liên hệ" },
  { v: "archived", label: "Lưu trữ" },
];

const STATUS_LABEL: Record<ContactStatus, string> = {
  new: "Chưa đọc",
  read: "Đã đọc",
  replied: "Đã liên hệ",
  archived: "Lưu trữ",
};

function formatDateTime(s: string) {
  if (!s) return "—";
  return new Date(s).toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function timeAgo(s: string) {
  const d = Date.now() - new Date(s).getTime();
  const m = Math.floor(d / 60000);
  if (m < 1) return "vừa xong";
  if (m < 60) return `${m} phút trước`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} giờ trước`;
  const day = Math.floor(h / 24);
  if (day < 30) return `${day} ngày trước`;
  return formatDateTime(s);
}

export default function AdminContactPage() {
  const [items, setItems] = useState<ContactSubmission[]>([]);
  const [summary, setSummary] = useState<ContactSummary>({
    new: 0,
    read: 0,
    replied: 0,
    archived: 0,
    total: 0,
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<ContactStatus | "all">("all");
  const [editing, setEditing] = useState<ContactSubmission | null>(null);
  const [busy, setBusy] = useState(false);

  const reload = async () => {
    setLoading(true);
    try {
      const data = await apiListContacts({
        status: tab === "all" ? "" : tab,
      });
      setItems(data.items);
      setSummary(data.summary);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        (c.email || "").toLowerCase().includes(q) ||
        (c.note || "").toLowerCase().includes(q) ||
        (c.district || "").toLowerCase().includes(q)
    );
  }, [items, search]);

  const openDetail = async (id: number) => {
    try {
      const c = await apiGetContact(id); // server tự mark "read"
      setEditing(c);
      // refresh summary
      reload();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Lỗi");
    }
  };

  const updateStatus = async (id: number, status: ContactStatus) => {
    setBusy(true);
    try {
      const updated = await apiUpdateContactStatus(id, status);
      setEditing(updated);
      await reload();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Lỗi");
    } finally {
      setBusy(false);
    }
  };

  const remove = async (c: ContactSubmission) => {
    if (!confirm(`Xoá yêu cầu từ "${c.name}"? Hành động này không thể hoàn tác.`))
      return;
    setBusy(true);
    try {
      await apiDeleteContact(c.id);
      setEditing(null);
      await reload();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Lỗi");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="admin-header">
        <div>
          <h1>Yêu cầu tư vấn</h1>
          <p className="muted" style={{ marginTop: 6 }}>
            {summary.total} yêu cầu — <strong style={{ color: "var(--terra-700)" }}>{summary.new}</strong> chưa đọc.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="contact-tabs">
        {STATUS_TABS.map((t) => {
          const count =
            t.v === "all"
              ? summary.total
              : (summary[t.v as ContactStatus] as number) || 0;
          return (
            <button
              key={t.v}
              className={`contact-tab${tab === t.v ? " is-active" : ""}`}
              onClick={() => setTab(t.v)}
              type="button"
            >
              {t.label}
              <span className="contact-tab-count">{count}</span>
            </button>
          );
        })}
      </div>

      <div className="toolbar" style={{ marginTop: 18 }}>
        <input
          type="search"
          placeholder="Tìm theo tên, SĐT, email, ghi chú..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="admin-card" style={{ padding: 0, overflow: "hidden" }}>
        {loading ? (
          <div className="loading-block">Đang tải...</div>
        ) : filtered.length === 0 ? (
          <div className="empty">
            <h3>Không có yêu cầu nào</h3>
            <p>
              {tab === "new"
                ? "Tất cả yêu cầu đều đã được xem."
                : "Bộ lọc hiện tại không có dữ liệu."}
            </p>
          </div>
        ) : (
          <div className="admin-table-scroll">
            <table className="admin-table cols-contacts">
              <thead>
                <tr>
                  <th></th>
                  <th>Khách</th>
                  <th>SĐT</th>
                  <th>Yêu cầu</th>
                  <th>Trạng thái</th>
                  <th>Thời gian</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => (
                  <tr
                    key={c.id}
                    className={c.status === "new" ? "row-unread" : ""}
                    onClick={() => openDetail(c.id)}
                    style={{ cursor: "pointer" }}
                  >
                    <td>
                      {c.status === "new" && (
                        <span className="dot-unread" aria-label="Chưa đọc" />
                      )}
                    </td>
                    <td>
                      <div className="cell-stack">
                        <div style={{ fontWeight: 600 }} title={c.name}>{c.name}</div>
                        <div style={{ fontSize: 12.5, color: "var(--text-soft)" }}>
                          #{c.id.toString().padStart(5, "0")}
                        </div>
                      </div>
                    </td>
                    <td className="num">{c.phone}</td>
                    <td>
                      <div className="cell-stack">
                        <div style={{ fontSize: 13.5 }} title={`${c.type || ""}${c.budget ? " · " + c.budget : ""}`}>
                          {c.type && <strong>{c.type}</strong>}
                          {c.budget && (
                            <span style={{ color: "var(--text-soft)" }}>
                              {" · "}
                              {c.budget}
                            </span>
                          )}
                        </div>
                        {c.district && (
                          <div style={{ fontSize: 12.5, color: "var(--text-soft)" }} title={c.district}>
                            📍 {c.district}
                          </div>
                        )}
                      </div>
                    </td>
                    <td>
                      <span className={`status-chip status-chip--${c.status}`}>
                        {STATUS_LABEL[c.status]}
                      </span>
                    </td>
                    <td>
                      <div className="cell-stack">
                        <div style={{ fontSize: 13 }}>{timeAgo(c.created_at)}</div>
                        <div style={{ fontSize: 12, color: "var(--text-soft)" }}>
                          {formatDateTime(c.created_at)}
                        </div>
                      </div>
                    </td>
                    <td onClick={(e) => e.stopPropagation()} style={{ textAlign: "right" }}>
                      <RowMenu
                        items={[
                          {
                            label: "Xem chi tiết",
                            onClick: () => openDetail(c.id),
                          },
                          {
                            label:
                              c.status === "new" ? "Đánh dấu đã đọc" : "Đánh dấu chưa đọc",
                            onClick: () =>
                              updateStatus(c.id, c.status === "new" ? "read" : "new"),
                            disabled: busy,
                          },
                          {
                            label: "Đánh dấu đã liên hệ",
                            variant: "primary",
                            onClick: () => updateStatus(c.id, "replied"),
                            disabled: busy || c.status === "replied",
                          },
                          {
                            label:
                              c.status === "archived" ? "Khôi phục" : "Lưu trữ",
                            onClick: () =>
                              updateStatus(
                                c.id,
                                c.status === "archived" ? "read" : "archived"
                              ),
                            disabled: busy,
                          },
                          { label: "", divider: true },
                          {
                            label: "Xoá",
                            variant: "danger",
                            onClick: () => remove(c),
                            disabled: busy,
                          },
                        ]}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={!!editing}
        title={editing ? `Yêu cầu #${editing.id.toString().padStart(5, "0")}` : ""}
        onClose={() => setEditing(null)}
        size="lg"
        footer={
          editing ? (
            <>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => remove(editing)}
                disabled={busy}
                style={{ marginRight: "auto", color: "var(--terra-700)" }}
              >
                Xoá yêu cầu
              </button>
              {editing.status !== "replied" && (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => updateStatus(editing.id, "replied")}
                  disabled={busy}
                >
                  Đánh dấu đã liên hệ
                </button>
              )}
              {editing.status !== "archived" && (
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => updateStatus(editing.id, "archived")}
                  disabled={busy}
                >
                  Lưu trữ
                </button>
              )}
              {editing.status === "archived" && (
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => updateStatus(editing.id, "read")}
                  disabled={busy}
                >
                  Khôi phục
                </button>
              )}
            </>
          ) : null
        }
      >
        {editing && <ContactDetail c={editing} />}
      </Modal>
    </>
  );
}

function ContactDetail({ c }: { c: ContactSubmission }) {
  const zaloMsg = `Chào ${c.name}! Đội HOMI đã nhận yêu cầu của bạn (mã #${c.id.toString().padStart(
    5,
    "0"
  )}). Mình muốn tư vấn thêm về căn hộ phù hợp với nhu cầu của bạn.`;
  const zalo = getZaloUrl(zaloMsg);

  return (
    <div style={{ display: "grid", gap: 18 }}>
      {/* Top: name + meta + actions */}
      <div className="contact-detail-head">
        <div>
          <div className="contact-detail-name">{c.name}</div>
          <div className="contact-detail-meta">
            <a href={`tel:${c.phone}`} className="contact-detail-phone num">
              📞 {c.phone}
            </a>
            {c.email && (
              <a href={`mailto:${c.email}`} className="contact-detail-email">
                ✉ {c.email}
              </a>
            )}
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {zalo && zalo !== "#" && (
            <a
              href={zalo}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-accent btn-sm"
            >
              Nhắn Zalo
            </a>
          )}
          <a href={`tel:${c.phone}`} className="btn btn-primary btn-sm">
            Gọi ngay
          </a>
        </div>
      </div>

      {/* Yêu cầu */}
      <div className="admin-section">
        <div className="admin-section-title">Yêu cầu của khách</div>
        <div className="contact-detail-grid">
          <Field label="Loại căn" value={c.type} />
          <Field label="Ngân sách" value={c.budget} />
          <Field label="Khu vực mong muốn" value={c.district} />
          <Field label="Mã yêu cầu" value={`#${c.id.toString().padStart(5, "0")}`} />
        </div>
        {c.note && (
          <>
            <div
              style={{
                marginTop: 16,
                marginBottom: 6,
                fontSize: 12,
                color: "var(--text-soft)",
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: "0.06em",
              }}
            >
              Ghi chú thêm
            </div>
            <div className="contact-detail-note">{c.note}</div>
          </>
        )}
      </div>

      {/* Metadata */}
      <div className="admin-section">
        <div className="admin-section-title">Metadata</div>
        <div className="contact-detail-grid">
          <Field
            label="Trạng thái"
            value={
              <span className={`status-chip status-chip--${c.status}`}>
                {
                  ({
                    new: "Chưa đọc",
                    read: "Đã đọc",
                    replied: "Đã liên hệ",
                    archived: "Lưu trữ",
                  } as Record<string, string>)[c.status]
                }
              </span>
            }
          />
          <Field label="Nguồn" value={c.source || "lien-he"} />
          <Field label="Gửi lúc" value={formatDateTime(c.created_at)} />
          <Field label="Cập nhật" value={formatDateTime(c.updated_at)} />
          {c.ip && <Field label="IP" value={<span className="num">{c.ip}</span>} />}
          {c.user_agent && (
            <Field
              label="Trình duyệt"
              value={
                <span style={{ fontSize: 12.5, wordBreak: "break-word" }}>
                  {c.user_agent}
                </span>
              }
            />
          )}
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode | null | undefined;
}) {
  return (
    <div className="contact-field">
      <div className="contact-field-label">{label}</div>
      <div className="contact-field-value">
        {value || <span style={{ color: "var(--text-soft)" }}>—</span>}
      </div>
    </div>
  );
}
