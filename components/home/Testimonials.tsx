const items = [
  {
    quote:
      "Mình thuê căn 2PN ở Thảo Điền qua HOMI, ảnh 1-1 với thực tế. Quy trình ký hợp đồng chỉ mất 2 ngày, không có phí ẩn nào.",
    name: "Linh Nguyễn",
    role: "Marketing Director · An Phú",
  },
  {
    quote:
      "Mình là expat từ Singapore. HOMI có support tiếng Anh, hợp đồng song ngữ, chủ nhà đáng tin. Đáng giá từng đồng.",
    name: "Daniel C.",
    role: "Tech expat · Q.1",
  },
  {
    quote:
      "Đã thuê căn 1PN ở Vinhomes Central Park gần 2 năm qua HOMI. Có sự cố gì chỉ cần nhắn Zalo, hôm sau là có thợ tới sửa.",
    name: "Trang Đỗ",
    role: "Freelancer · Bình Thạnh",
  },
];

export default function Testimonials() {
  return (
    <section className="section" style={{ background: "var(--cream-100)" }}>
      <div className="container">
        <div className="section-head">
          <div>
            <span className="eyebrow">Khách hàng nói gì về HOMI</span>
            <h2 style={{ marginTop: 14 }}>
              Niềm tin được xây từ <em style={{ fontStyle: "italic", color: "var(--terra-600)" }}>từng câu chuyện</em>.
            </h2>
          </div>
        </div>
        <div className="testi-grid">
          {items.map((t, i) => (
            <div className="testi" key={i}>
              <div style={{ color: "var(--terra-500)", fontSize: 22, lineHeight: 1, fontFamily: "var(--font-display), serif" }}>
                ❝
              </div>
              <p className="testi-quote">{t.quote}</p>
              <div className="testi-author">
                <div className="testi-avatar">{t.name.charAt(0)}</div>
                <div>
                  <div className="testi-name">{t.name}</div>
                  <div className="testi-role">{t.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
