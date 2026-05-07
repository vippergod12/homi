"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  apiGetApartments,
  apiGetDistricts,
  apiListContacts,
  type ContactSummary,
} from "@/lib/api-client";
import type { Apartment, ContactSubmission, District } from "@/lib/types";
import { formatPriceMonthly, formatTypeShort } from "@/lib/utils/format";

function timeAgo(s: string) {
  const d = Date.now() - new Date(s).getTime();
  const m = Math.floor(d / 60000);
  if (m < 1) return "vừa xong";
  if (m < 60) return `${m} phút trước`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} giờ trước`;
  const day = Math.floor(h / 24);
  if (day < 30) return `${day} ngày trước`;
  return new Date(s).toLocaleDateString("vi-VN");
}

export default function AdminDashboard() {
  const [apartments, setApartments] = useState<Apartment[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [contacts, setContacts] = useState<ContactSubmission[]>([]);
  const [contactSummary, setContactSummary] = useState<ContactSummary>({
    new: 0,
    read: 0,
    replied: 0,
    archived: 0,
    total: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiGetApartments({ limit: 200 }),
      apiGetDistricts(),
      apiListContacts({ limit: 6 }).catch(() => ({
        items: [] as ContactSubmission[],
        summary: { new: 0, read: 0, replied: 0, archived: 0, total: 0 },
      })),
    ])
      .then(([a, d, c]) => {
        setApartments(a);
        setDistricts(d);
        setContacts(c.items);
        setContactSummary(c.summary);
      })
      .finally(() => setLoading(false));
  }, []);

  const total = apartments.length;
  const available = apartments.filter((a) => a.status === "available").length;
  const featured = apartments.filter((a) => a.is_featured).length;
  const recent = [...apartments]
    .sort((a, b) => (b.updated_at || "").localeCompare(a.updated_at || ""))
    .slice(0, 6);

  return (
    <>
      <div className="admin-header">
        <div>
          <h1>Tổng quan hệ thống</h1>
          <p className="muted" style={{ marginTop: 6 }}>
            Quản lý nhanh các căn hộ và khu vực đang được liệt kê trên HOMI.
          </p>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <Link href="/admin/apartments" className="btn btn-ghost">
            Quản lý căn hộ →
          </Link>
          <Link href="/admin/apartments?new=1" className="btn btn-primary">
            + Thêm căn hộ
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="loading-block">Đang tải dữ liệu...</div>
      ) : (
        <>
          <div className="kpi-grid">
            <div className="kpi">
              <div className="kpi-label">Căn hộ</div>
              <div className="kpi-value">{total}</div>
            </div>
            <div className="kpi">
              <div className="kpi-label">Đang cho thuê</div>
              <div className="kpi-value">{available}</div>
            </div>
            <div className="kpi">
              <div className="kpi-label">Nổi bật</div>
              <div className="kpi-value">{featured}</div>
            </div>
            <div className="kpi">
              <div className="kpi-label">Khu vực</div>
              <div className="kpi-value">{districts.length}</div>
            </div>
            <Link
              href="/admin/lien-he"
              className={`kpi kpi-link${
                contactSummary.new > 0 ? " kpi--alert" : ""
              }`}
            >
              <div className="kpi-label">Yêu cầu mới</div>
              <div className="kpi-value">{contactSummary.new}</div>
              <div className="kpi-foot">
                {contactSummary.total} tổng · {contactSummary.replied} đã liên hệ
              </div>
            </Link>
          </div>

          <div className="admin-card">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 14,
              }}
            >
              <h2 style={{ fontSize: 20 }}>Cập nhật gần đây</h2>
              <Link href="/admin/apartments" style={{ fontSize: 13, color: "var(--sage-700)", fontWeight: 600 }}>
                Xem tất cả →
              </Link>
            </div>

            <div className="admin-table-scroll">
              <table className="admin-table cols-recent">
                <thead>
                  <tr>
                    <th>Tên căn</th>
                    <th>Khu vực</th>
                    <th>Loại</th>
                    <th>Giá / tháng</th>
                    <th>Trạng thái</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((a) => (
                    <tr key={a.id}>
                      <td>
                        <div className="cell-stack">
                          <div style={{ fontWeight: 600 }} title={a.name}>
                            {a.name}
                          </div>
                          <div
                            style={{ fontSize: 12.5, color: "var(--text-soft)" }}
                            title={`/can-ho/${a.slug}`}
                          >
                            /can-ho/{a.slug}
                          </div>
                        </div>
                      </td>
                      <td title={a.district_name || ""}>{a.district_name}</td>
                      <td>{formatTypeShort(a.type)}</td>
                      <td className="num">
                        {formatPriceMonthly(a.price_monthly)}
                      </td>
                      <td>
                        <span
                          className="chip"
                          style={{
                            background:
                              a.status === "available"
                                ? "var(--sage-100)"
                                : a.status === "rented"
                                ? "var(--terra-100)"
                                : "var(--cream-200)",
                            color:
                              a.status === "available"
                                ? "var(--sage-800)"
                                : a.status === "rented"
                                ? "var(--terra-700)"
                                : "var(--ink-700)",
                          }}
                        >
                          {a.status === "available"
                            ? "Đang cho thuê"
                            : a.status === "rented"
                            ? "Đã có khách"
                            : "Bảo trì"}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {recent.length === 0 && (
                    <tr>
                      <td
                        colSpan={5}
                        style={{
                          textAlign: "center",
                          padding: 32,
                          color: "var(--text-soft)",
                        }}
                      >
                        Chưa có căn hộ nào — bấm "Thêm căn hộ" để bắt đầu.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="admin-card" style={{ marginTop: 24 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 14,
              }}
            >
              <h2 style={{ fontSize: 20 }}>Yêu cầu tư vấn gần đây</h2>
              <Link
                href="/admin/lien-he"
                style={{
                  fontSize: 13,
                  color: "var(--sage-700)",
                  fontWeight: 600,
                }}
              >
                Xem tất cả →
              </Link>
            </div>

            {contacts.length === 0 ? (
              <div
                style={{
                  textAlign: "center",
                  padding: "32px 0",
                  color: "var(--text-soft)",
                }}
              >
                Chưa có yêu cầu nào từ khách.
              </div>
            ) : (
              <div className="recent-contacts">
                {contacts.map((c) => (
                  <Link
                    key={c.id}
                    href={`/admin/lien-he`}
                    className={`recent-contact${
                      c.status === "new" ? " is-unread" : ""
                    }`}
                  >
                    <div className="recent-contact-avatar" aria-hidden="true">
                      {c.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="recent-contact-body">
                      <div className="recent-contact-top">
                        <strong>{c.name}</strong>
                        <span className="num" style={{ fontSize: 12.5 }}>
                          {c.phone}
                        </span>
                      </div>
                      <div className="recent-contact-meta">
                        {c.type && <span>{c.type}</span>}
                        {c.budget && <span>{c.budget}</span>}
                        {c.district && <span>📍 {c.district}</span>}
                      </div>
                      {c.note && (
                        <div className="recent-contact-note">{c.note}</div>
                      )}
                    </div>
                    <div className="recent-contact-time">
                      {c.status === "new" && (
                        <span className="dot-unread" aria-hidden="true" />
                      )}
                      {timeAgo(c.created_at)}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </>
  );
}
