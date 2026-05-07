const phrases = [
  "An cư đúng nghĩa",
  "Nội thất sẵn sàng",
  "View triệu đô",
  "Cọc 2 tháng",
  "Bảo trì 24/7",
  "Hỗ trợ pháp lý",
  "Dọn vào ngay",
  "Chính chủ",
];

export default function Marquee() {
  const items = [...phrases, ...phrases];
  return (
    <div className="marquee" aria-hidden>
      <div className="marquee-track">
        {items.map((p, i) => (
          <span key={i}>
            {p}
            <span className="dot" />
          </span>
        ))}
      </div>
    </div>
  );
}
