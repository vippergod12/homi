"use client";

import { getZaloUrl, getHotline, getZaloPhone } from "@/lib/utils/zalo";

export default function FloatingActions() {
  const phone = getHotline() || getZaloPhone();
  const zalo = getZaloUrl(
    "Chào shop! Mình muốn được tư vấn căn hộ phù hợp với nhu cầu hiện tại."
  );

  return (
    <div className="float-actions" aria-label="Liên hệ nhanh">
      <a
        href={zalo}
        target="_blank"
        rel="noreferrer noopener"
        className="float-btn zalo"
        aria-label="Liên hệ Zalo"
        title="Liên hệ qua Zalo"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M12 2C6.48 2 2 6.03 2 11c0 2.53 1.17 4.81 3.06 6.45L4 22l4.74-1.95C9.74 20.55 10.86 21 12 21c5.52 0 10-4.03 10-10S17.52 2 12 2Zm-2.6 7.4h.96l3.43 5.16h-1.04l-.86-1.32H8.94l-.85 1.32H7.05l2.35-5.16Zm.45.99-.99 1.93h1.97l-.98-1.93Zm5.31-.99h.92v4.31h2.18v.85h-3.1V9.4Z"/>
        </svg>
      </a>
      {phone && (
        <a
          href={`tel:${phone}`}
          className="float-btn phone"
          aria-label="Gọi hotline"
          title={`Gọi ${phone}`}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92Z"/>
          </svg>
        </a>
      )}
    </div>
  );
}
