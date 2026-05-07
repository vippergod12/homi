"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * App Router `template.tsx` re-mount mỗi lần điều hướng.
 * Kết hợp animation `page-fade-in` để cảm giác chuyển trang mượt.
 */
export default function PublicTemplate({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  useEffect(() => {
    // Sau khi animation start, đưa scroll về đầu để người dùng thấy nội dung mới
    // (Next.js đã auto-scroll, nhưng làm thêm cho chắc với nested route).
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    }
  }, [pathname]);

  return <div className="page-transition">{children}</div>;
}
