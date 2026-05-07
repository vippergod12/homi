const steps = [
  {
    title: "Chọn căn hộ",
    desc: "Xem ảnh thực tế, video, mô tả chi tiết và giá cụ thể từng căn — không cần lăn tăn câu hỏi giấu giá.",
  },
  {
    title: "Đặt lịch xem nhà",
    desc: "Liên hệ Zalo HOMI, chọn khung giờ phù hợp. Chúng tôi đưa bạn đi xem trực tiếp, miễn phí 100%.",
  },
  {
    title: "Ký hợp đồng",
    desc: "Hợp đồng minh bạch, đặt cọc đúng quy định. HOMI hỗ trợ thương lượng giá và điều khoản với chủ nhà.",
  },
  {
    title: "Dọn vào ở",
    desc: "Nhận bàn giao có biên bản, kiểm kê nội thất. HOMI đồng hành xử lý sự cố trong suốt quá trình thuê.",
  },
];

export default function Process() {
  return (
    <section className="section" style={{ background: "var(--cream-100)" }}>
      <div className="container">
        <div className="section-head">
          <div>
            <span className="eyebrow">Quy trình thuê nhà tại HOMI</span>
            <h2 style={{ marginTop: 14 }}>
              4 bước nhẹ nhàng — bạn dọn vào, chúng tôi lo phần còn lại.
            </h2>
            <p>
              Toàn bộ quá trình từ tìm căn hộ đến nhận bàn giao chỉ mất 2-5 ngày
              làm việc. Bạn không cần phí môi giới ẩn, không cần đôi co với chủ nhà.
            </p>
          </div>
        </div>
        <div className="steps">
          {steps.map((s, i) => (
            <div className="step" key={i}>
              <div className="step-num">0{i + 1}</div>
              <h3>{s.title}</h3>
              <p>{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
