"use client";

interface Props {
  currentPage: number;
  totalPages: number;
  onChange: (page: number) => void;
  totalItems?: number;
  pageSize?: number;
}

export default function Pagination({
  currentPage,
  totalPages,
  onChange,
  totalItems,
  pageSize,
}: Props) {
  if (totalPages <= 1) {
    if (totalItems !== undefined && pageSize !== undefined && totalItems > 0) {
      return (
        <div className="pagination">
          <div className="pagination-info">
            Hiển thị <strong className="num">{totalItems}</strong> kết quả
          </div>
        </div>
      );
    }
    return null;
  }

  const pages = getPageNumbers(currentPage, totalPages);
  const fromIdx = pageSize ? (currentPage - 1) * pageSize + 1 : null;
  const toIdx =
    pageSize && totalItems
      ? Math.min(currentPage * pageSize, totalItems)
      : null;

  return (
    <nav className="pagination" aria-label="Phân trang">
      <div className="pagination-info">
        {fromIdx && toIdx && totalItems !== undefined ? (
          <>
            Hiển thị{" "}
            <strong className="num">
              {fromIdx}–{toIdx}
            </strong>{" "}
            trên <strong className="num">{totalItems}</strong> kết quả
          </>
        ) : (
          <>
            Trang <strong className="num">{currentPage}</strong> /{" "}
            <strong className="num">{totalPages}</strong>
          </>
        )}
      </div>
      <div className="pagination-controls">
        <button
          type="button"
          className="pagination-btn"
          onClick={() => onChange(currentPage - 1)}
          disabled={currentPage <= 1}
          aria-label="Trang trước"
        >
          ← Trước
        </button>
        {pages.map((p, i) =>
          p === "..." ? (
            <span
              key={`gap-${i}`}
              className="pagination-gap"
              aria-hidden="true"
            >
              …
            </span>
          ) : (
            <button
              key={p}
              type="button"
              className={`pagination-btn pagination-page${
                p === currentPage ? " is-active" : ""
              }`}
              onClick={() => onChange(p)}
              aria-current={p === currentPage ? "page" : undefined}
            >
              {p}
            </button>
          )
        )}
        <button
          type="button"
          className="pagination-btn"
          onClick={() => onChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          aria-label="Trang sau"
        >
          Sau →
        </button>
      </div>
    </nav>
  );
}

function getPageNumbers(
  current: number,
  total: number
): Array<number | "..."> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages: Array<number | "..."> = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  if (start > 2) pages.push("...");
  for (let i = start; i <= end; i++) pages.push(i);
  if (end < total - 1) pages.push("...");
  pages.push(total);
  return pages;
}
