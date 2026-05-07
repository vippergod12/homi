export default function Story() {
  return (
    <section className="section">
      <div className="container">
        <div className="story-grid">
          <div className="story-image">
            <img
              src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=80"
              alt="Căn hộ HOMI"
            />
            <div className="story-badge">
              <strong>2018</strong>
              <span>NĂM HOMI ĐƯỢC THÀNH LẬP</span>
            </div>
          </div>

          <div className="story-text">
            <span className="eyebrow">Câu chuyện HOMI</span>
            <h2 style={{ marginTop: 14 }}>
              Chúng tôi tin rằng "nhà" là <em style={{ fontStyle: "italic", color: "var(--sage-700)" }}>cảm giác</em>,
              không chỉ là 4 bức tường.
            </h2>
            <p>
              HOMI ra đời từ trải nghiệm của chính những người sáng lập — đã 7 năm
              loay hoay đi tìm chỗ ở phù hợp tại Sài Gòn. Chúng tôi hiểu rõ cảm giác
              được lừa cọc, mất tiền môi giới ẩn, hay đến xem nhà thực tế khác xa quảng cáo.
            </p>
            <p>
              Từ năm 2018, chúng tôi đặt ra một quy chuẩn: mọi căn hộ trên HOMI đều
              được đội ngũ trực tiếp xác minh — chụp ảnh thực tế, kiểm tra giấy tờ,
              gặp chủ nhà. Bạn thấy gì trên web là thấy đó ngoài đời.
            </p>
            <p>
              Hôm nay, hơn 12,000 khách thuê đã tìm được "nhà" với chúng tôi. Mỗi
              căn hộ tại HOMI là một câu chuyện đang chờ chủ mới viết tiếp.
            </p>

            <div style={{ display: "flex", gap: 36, marginTop: 36, flexWrap: "wrap" }}>
              <div>
                <div
                  className="num"
                  style={{
                    fontFamily: "var(--font-display), serif",
                    fontSize: 36,
                    fontWeight: 600,
                    lineHeight: 1,
                    letterSpacing: "-0.02em",
                  }}
                >
                  12,000+
                </div>
                <div
                  style={{
                    fontSize: 11.5,
                    color: "var(--text-soft)",
                    letterSpacing: "0.14em",
                    textTransform: "uppercase",
                    fontWeight: 600,
                    marginTop: 6,
                  }}
                >
                  khách đã tìm được nhà
                </div>
              </div>
              <div>
                <div
                  className="num"
                  style={{
                    fontFamily: "var(--font-display), serif",
                    fontSize: 36,
                    fontWeight: 600,
                    lineHeight: 1,
                    letterSpacing: "-0.02em",
                  }}
                >
                  98%
                </div>
                <div
                  style={{
                    fontSize: 11.5,
                    color: "var(--text-soft)",
                    letterSpacing: "0.14em",
                    textTransform: "uppercase",
                    fontWeight: 600,
                    marginTop: 6,
                  }}
                >
                  khách giới thiệu bạn bè
                </div>
              </div>
              <div>
                <div
                  className="num"
                  style={{
                    fontFamily: "var(--font-display), serif",
                    fontSize: 36,
                    fontWeight: 600,
                    lineHeight: 1,
                    letterSpacing: "-0.02em",
                  }}
                >
                  0₫
                </div>
                <div
                  style={{
                    fontSize: 11.5,
                    color: "var(--text-soft)",
                    letterSpacing: "0.14em",
                    textTransform: "uppercase",
                    fontWeight: 600,
                    marginTop: 6,
                  }}
                >
                  phí môi giới ẩn
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
