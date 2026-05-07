"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { apiGetApartments, apiGetDistricts } from "@/lib/api-client";
import type { Apartment, District } from "@/lib/types";
import { formatPriceMonthly, formatTypeShort } from "@/lib/utils/format";

export default function AdminDashboard() {
  const [apartments, setApartments] = useState<Apartment[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([apiGetApartments({ limit: 200 }), apiGetDistricts()])
      .then(([a, d]) => {
        setApartments(a);
        setDistricts(d);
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

            <table className="admin-table">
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
                      <div style={{ fontWeight: 600 }}>{a.name}</div>
                      <div style={{ fontSize: 12.5, color: "var(--text-soft)" }}>
                        /can-ho/{a.slug}
                      </div>
                    </td>
                    <td>{a.district_name}</td>
                    <td>{formatTypeShort(a.type)}</td>
                    <td>{formatPriceMonthly(a.price_monthly)}</td>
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
                    <td colSpan={5} style={{ textAlign: "center", padding: 32, color: "var(--text-soft)" }}>
                      Chưa có căn hộ nào — bấm "Thêm căn hộ" để bắt đầu.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}
