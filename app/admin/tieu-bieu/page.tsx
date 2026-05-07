"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  apiGetApartments,
  apiListFeatured,
  apiSaveFeatured,
} from "@/lib/api-client";
import type { Apartment } from "@/lib/types";
import { formatPriceMonthly, formatTypeShort } from "@/lib/utils/format";
import { pickHero } from "@/lib/utils/image";

// ============================================================
// Sortable card row — đại diện 1 căn trong panel "Đang hiển thị"
// ============================================================

function SortableCard({
  apt,
  index,
  onRemove,
}: {
  apt: Apartment;
  index: number;
  onRemove: (id: number) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: apt.id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 10 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`feat-row${isDragging ? " is-dragging" : ""}`}
    >
      <button
        type="button"
        className="feat-handle"
        {...attributes}
        {...listeners}
        aria-label={`Kéo để sắp xếp căn ${apt.name}`}
        title="Kéo để sắp xếp"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="currentColor"
          aria-hidden="true"
        >
          <circle cx="5" cy="3" r="1.4" />
          <circle cx="11" cy="3" r="1.4" />
          <circle cx="5" cy="8" r="1.4" />
          <circle cx="11" cy="8" r="1.4" />
          <circle cx="5" cy="13" r="1.4" />
          <circle cx="11" cy="13" r="1.4" />
        </svg>
      </button>
      <span className="feat-rank num" aria-label={`Vị trí ${index + 1}`}>
        {index + 1}
      </span>
      <div className="feat-thumb">
        <Image
          src={pickHero(apt.hero_image, apt.images)}
          alt={apt.name}
          fill
          sizes="80px"
          style={{ objectFit: "cover" }}
        />
      </div>
      <div className="feat-info">
        <div className="feat-name" title={apt.name}>
          {apt.name}
        </div>
        <div className="feat-meta">
          <span>{apt.district_name}</span>
          <span>·</span>
          <span>{formatTypeShort(apt.type)}</span>
          <span>·</span>
          <span className="num">{formatPriceMonthly(apt.price_monthly)}</span>
        </div>
      </div>
      <button
        type="button"
        className="feat-remove"
        onClick={() => onRemove(apt.id)}
        aria-label="Bỏ khỏi danh sách"
        title="Bỏ khỏi danh sách"
      >
        ✕
      </button>
    </div>
  );
}

// ============================================================
// Card hiển thị 1 căn ở panel trái "Có thể thêm"
// ============================================================

function PoolCard({
  apt,
  onAdd,
  disabled,
}: {
  apt: Apartment;
  onAdd: (apt: Apartment) => void;
  disabled?: boolean;
}) {
  return (
    <div className={`feat-pool-row${disabled ? " is-disabled" : ""}`}>
      <div className="feat-thumb feat-thumb--sm">
        <Image
          src={pickHero(apt.hero_image, apt.images)}
          alt={apt.name}
          fill
          sizes="60px"
          style={{ objectFit: "cover" }}
        />
      </div>
      <div className="feat-info">
        <div className="feat-name" title={apt.name}>
          {apt.name}
        </div>
        <div className="feat-meta">
          <span>{apt.district_name}</span>
          <span>·</span>
          <span className="num">{formatPriceMonthly(apt.price_monthly)}</span>
        </div>
      </div>
      <button
        type="button"
        className="btn btn-ghost btn-sm"
        onClick={() => onAdd(apt)}
        disabled={disabled}
      >
        {disabled ? "Đã thêm" : "+ Thêm"}
      </button>
    </div>
  );
}

// ============================================================
// Page
// ============================================================

export default function FeaturedAdminPage() {
  const [allApartments, setAllApartments] = useState<Apartment[]>([]);
  const [featured, setFeatured] = useState<Apartment[]>([]);
  const [originalIds, setOriginalIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState<number | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 200, tolerance: 6 },
    }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  // ---------- Load data ----------
  useEffect(() => {
    let active = true;
    Promise.all([apiGetApartments({ limit: 200 }), apiListFeatured()])
      .then(([all, feats]) => {
        if (!active) return;
        setAllApartments(all);
        setFeatured(feats);
        setOriginalIds(feats.map((f) => f.id));
      })
      .catch((err) => {
        if (active)
          setError(err instanceof Error ? err.message : "Không tải được dữ liệu");
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  // ---------- Derived state ----------
  const featuredIds = useMemo(
    () => new Set(featured.map((f) => f.id)),
    [featured]
  );

  const isDirty = useMemo(() => {
    if (featured.length !== originalIds.length) return true;
    return featured.some((f, i) => f.id !== originalIds[i]);
  }, [featured, originalIds]);

  const pool = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allApartments
      .filter((a) => a.status !== "maintenance") // bảo trì → ẩn
      .filter((a) => {
        if (!q) return true;
        return (
          a.name.toLowerCase().includes(q) ||
          (a.district_name || "").toLowerCase().includes(q) ||
          (a.building || "").toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        // Đẩy những căn chưa featured lên đầu
        const aFeat = featuredIds.has(a.id) ? 1 : 0;
        const bFeat = featuredIds.has(b.id) ? 1 : 0;
        if (aFeat !== bFeat) return aFeat - bFeat;
        return (b.updated_at || "").localeCompare(a.updated_at || "");
      });
  }, [allApartments, search, featuredIds]);

  // ---------- Handlers ----------
  const handleAdd = (apt: Apartment) => {
    if (featuredIds.has(apt.id)) return;
    setFeatured((curr) => [...curr, apt]);
  };

  const handleRemove = (id: number) => {
    setFeatured((curr) => curr.filter((f) => f.id !== id));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    setFeatured((items) => {
      const oldIdx = items.findIndex((i) => i.id === active.id);
      const newIdx = items.findIndex((i) => i.id === over.id);
      if (oldIdx < 0 || newIdx < 0) return items;
      return arrayMove(items, oldIdx, newIdx);
    });
  };

  const handleReset = () => {
    if (!confirm("Khôi phục về trạng thái lưu lần cuối?")) return;
    setFeatured(
      originalIds
        .map((id) => allApartments.find((a) => a.id === id))
        .filter((x): x is Apartment => Boolean(x))
    );
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    try {
      const ids = featured.map((f) => f.id);
      const res = await apiSaveFeatured(ids);
      setFeatured(res.items);
      setOriginalIds(res.items.map((f) => f.id));
      setSavedAt(Date.now());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không lưu được");
    } finally {
      setSaving(false);
    }
  };

  // ---------- Cảnh báo unsaved changes khi đóng tab ----------
  useEffect(() => {
    if (!isDirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [isDirty]);

  // ---------- Render ----------
  return (
    <>
      <div className="admin-header">
        <div>
          <h1>Căn hộ tiêu biểu</h1>
          <p className="muted" style={{ marginTop: 6 }}>
            Chọn các căn nổi bật và sắp xếp thứ tự hiển thị trên trang chủ.{" "}
            <strong>Kéo</strong> biểu tượng <span aria-hidden>⋮⋮</span> để đổi vị
            trí.
          </p>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {savedAt && !isDirty && (
            <span className="feat-saved-toast" aria-live="polite">
              ✓ Đã lưu
            </span>
          )}
          <button
            type="button"
            className="btn btn-ghost"
            onClick={handleReset}
            disabled={!isDirty || saving}
          >
            Hoàn tác
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleSave}
            disabled={!isDirty || saving}
          >
            {saving ? "Đang lưu..." : `Lưu thay đổi${isDirty ? "" : ""}`}
          </button>
        </div>
      </div>

      {error && (
        <div className="form-error" style={{ marginBottom: 16 }}>
          {error}
        </div>
      )}

      {loading ? (
        <div className="loading-block">Đang tải dữ liệu...</div>
      ) : (
        <div className="feat-grid">
          {/* ===== Panel trái: pool ===== */}
          <div className="admin-card feat-panel">
            <div className="feat-panel-head">
              <div>
                <h2 className="feat-panel-title">Có thể thêm</h2>
                <p className="muted" style={{ fontSize: 13 }}>
                  Tất cả căn hộ — bấm <strong>+ Thêm</strong> để đưa vào danh
                  sách tiêu biểu.
                </p>
              </div>
              <input
                type="search"
                placeholder="Tìm theo tên, khu vực..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="form-input"
                style={{ maxWidth: 260, height: 40 }}
              />
            </div>
            <div className="feat-pool-list">
              {pool.length === 0 ? (
                <div className="empty">
                  <p>Không có căn hộ nào khớp tìm kiếm.</p>
                </div>
              ) : (
                pool.map((apt) => (
                  <PoolCard
                    key={apt.id}
                    apt={apt}
                    disabled={featuredIds.has(apt.id)}
                    onAdd={handleAdd}
                  />
                ))
              )}
            </div>
          </div>

          {/* ===== Panel phải: đang hiển thị ===== */}
          <div className="admin-card feat-panel feat-panel--right">
            <div className="feat-panel-head">
              <div>
                <h2 className="feat-panel-title">
                  Đang hiển thị
                  <span className="feat-count num">{featured.length}</span>
                </h2>
                <p className="muted" style={{ fontSize: 13 }}>
                  Top căn này sẽ xuất hiện ở section{" "}
                  <Link href="/" style={{ color: "var(--sage-700)" }}>
                    "Tiêu biểu" trên trang chủ
                  </Link>
                  .
                </p>
              </div>
            </div>
            {featured.length === 0 ? (
              <div className="empty">
                <h3>Chưa có căn nào</h3>
                <p>
                  Hãy thêm vài căn từ panel bên trái để hiển thị trên trang chủ.
                </p>
              </div>
            ) : (
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext
                  items={featured.map((f) => f.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="feat-list">
                    {featured.map((apt, i) => (
                      <SortableCard
                        key={apt.id}
                        apt={apt}
                        index={i}
                        onRemove={handleRemove}
                      />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>
            )}
          </div>
        </div>
      )}
    </>
  );
}
