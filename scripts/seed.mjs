// Seed dữ liệu mẫu: 1 admin + 6 khu vực + 24 căn hộ chung cư cho thuê
// Chạy: npm run db:seed
import "dotenv/config";
import { neon } from "@neondatabase/serverless";
import bcrypt from "bcryptjs";

const sql = neon(process.env.DATABASE_URL);

const districts = [
  {
    slug: "quan-1",
    name: "Quận 1 — Trung tâm",
    description:
      "Trái tim Sài Gòn — sát Bến Thành, Phố đi bộ Nguyễn Huệ, Saigon Centre. Chung cư cao cấp tầm view sông và toà cao.",
    image:
      "https://images.unsplash.com/photo-1518684079-3c830dcef090?auto=format&fit=crop&w=1600&q=80",
    sort_order: 1,
  },
  {
    slug: "quan-2-thu-duc",
    name: "Quận 2 — Thảo Điền & Thủ Thiêm",
    description:
      "Khu compound quốc tế, chung cư hạng sang ven sông Sài Gòn. Yên tĩnh, nhiều tiện ích, gần BIS, ISHCMC.",
    image:
      "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1600&q=80",
    sort_order: 2,
  },
  {
    slug: "quan-7-phu-my-hung",
    name: "Quận 7 — Phú Mỹ Hưng",
    description:
      "Đô thị kiểu mẫu phong cách Singapore, không khí trong lành, công viên rộng, trường quốc tế gần kề.",
    image:
      "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1600&q=80",
    sort_order: 3,
  },
  {
    slug: "binh-thanh",
    name: "Bình Thạnh — Landmark 81",
    description:
      "Vinhomes Central Park, The Manor, Saigon Pearl. View sông, sát trung tâm, di chuyển nhanh sang Q.1.",
    image:
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1600&q=80",
    sort_order: 4,
  },
  {
    slug: "phu-nhuan-tan-binh",
    name: "Phú Nhuận — Tân Bình",
    description:
      "Gần sân bay Tân Sơn Nhất, nhiều căn hộ trung cấp giá tốt, phù hợp cho gia đình và freelancer.",
    image:
      "https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1600&q=80",
    sort_order: 5,
  },
  {
    slug: "thu-duc-vinhomes-grand-park",
    name: "Thủ Đức — Vinhomes Grand Park",
    description:
      "Đại đô thị 271ha, công viên ánh sáng, nhiều căn hộ mới, giá hợp lý cho gia đình trẻ.",
    image:
      "https://images.unsplash.com/photo-1460317442991-0ec209397118?auto=format&fit=crop&w=1600&q=80",
    sort_order: 6,
  },
];

// 24 căn hộ — phân bố đều theo 6 khu vực
const apartments = [
  // ====== QUẬN 1 ======
  {
    slug: "the-marq-q1-2pn-view-bitexco",
    name: "The Marq — 2PN view Bitexco, nội thất Italy",
    district: "quan-1",
    type: "2pn",
    building: "The Marq Q.1",
    address: "29B Nguyễn Đình Chiểu, P. Đa Kao, Q.1",
    area_m2: 88,
    bedrooms: 2,
    bathrooms: 2,
    floor: 22,
    furnished: "full",
    price_monthly: 58000000,
    deposit_months: 2,
    service_fee: 1800000,
    min_lease_months: 12,
    amenities: ["Hồ bơi vô cực", "Gym 5 sao", "Spa & Sauna", "Concierge 24/7", "Sky lounge", "Hầm xe rộng"],
    short_description:
      "Căn hộ siêu sang giữa lòng Q.1, view trực diện Bitexco và sông Sài Gòn. Nội thất nhập khẩu Ý.",
    description:
      "The Marq là dự án căn hộ hàng hiệu của Hongkong Land. Căn 2PN tầng cao, view 270°, full nội thất Poliform & Smeg. Phù hợp khách CEO, expat senior.",
    hero_image:
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1600&q=80",
    images: [
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=80",
    ],
    is_featured: true,
    is_hero: true,
  },
  {
    slug: "saigon-royal-1pn-cao-cap",
    name: "Saigon Royal — 1PN view sông, full nội thất",
    district: "quan-1",
    type: "1pn",
    building: "Saigon Royal",
    address: "34 Bến Vân Đồn, Q.4 (giáp Q.1)",
    area_m2: 56,
    bedrooms: 1,
    bathrooms: 1,
    floor: 18,
    furnished: "full",
    price_monthly: 22000000,
    deposit_months: 2,
    service_fee: 900000,
    min_lease_months: 6,
    amenities: ["Hồ bơi", "Gym", "BBQ rooftop", "Bảo vệ 24/7", "Hầm xe"],
    short_description: "1PN tầng cao, view sông và Bitexco, di chuyển 5 phút sang Q.1.",
    description:
      "Saigon Royal nổi tiếng vì vị trí và view sông. Căn 1PN 56m² thoáng, full nội thất hiện đại, máy giặt, máy sấy, sofa Italy.",
    hero_image:
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1600&q=80",
    images: [
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1560185007-c5ca9d2c014d?auto=format&fit=crop&w=1600&q=80",
    ],
    is_featured: true,
  },
  {
    slug: "saigon-pearl-3pn-gia-dinh",
    name: "Saigon Pearl — 3PN gia đình, view sông Sài Gòn",
    district: "quan-1",
    type: "3pn",
    building: "Saigon Pearl Topaz",
    address: "92 Nguyễn Hữu Cảnh, P.22, Bình Thạnh",
    area_m2: 134,
    bedrooms: 3,
    bathrooms: 2,
    floor: 14,
    furnished: "full",
    price_monthly: 42000000,
    deposit_months: 2,
    service_fee: 1500000,
    min_lease_months: 12,
    amenities: ["Hồ bơi", "Gym", "Sân tennis", "Trường mầm non quốc tế", "Bến du thuyền", "Bảo vệ 24/7"],
    short_description: "3PN rộng 134m², phù hợp gia đình expat có 1-2 con nhỏ.",
    description:
      "Saigon Pearl là quần thể compound quốc tế đầu tiên ven sông. Căn 3PN tầng trung, view sông trọn vẹn, có phòng làm việc + phòng người giúp việc.",
    hero_image:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=80",
    images: [
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1600&q=80",
    ],
    is_featured: true,
  },
  {
    slug: "vinhomes-golden-river-studio",
    name: "Vinhomes Golden River — Studio sang trọng",
    district: "quan-1",
    type: "studio",
    building: "Vinhomes Golden River Aqua",
    address: "Số 2 Tôn Đức Thắng, Q.1",
    area_m2: 36,
    bedrooms: 0,
    bathrooms: 1,
    floor: 25,
    furnished: "full",
    price_monthly: 19000000,
    deposit_months: 2,
    service_fee: 700000,
    min_lease_months: 6,
    amenities: ["Hồ bơi vô cực", "Gym Anytime Fitness", "Vincom Center", "Park 16ha", "Bảo vệ 24/7"],
    short_description: "Studio cao cấp ngay Q.1, đối diện Vincom Đồng Khởi, đi bộ ra phố Tây.",
    description:
      "Vinhomes Golden River Aqua 1 — studio 36m² tầng cao, view Landmark 81. Giường king size, bếp âm tủ, máy giặt riêng, ban công nhỏ.",
    hero_image:
      "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1600&q=80",
    images: [
      "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1600&q=80",
    ],
  },

  // ====== Q2 — THẢO ĐIỀN ======
  {
    slug: "the-river-thu-thiem-3pn-view-q1",
    name: "The River Thủ Thiêm — 3PN view Landmark 81",
    district: "quan-2-thu-duc",
    type: "3pn",
    building: "The River Thu Thiem",
    address: "Đại lộ Mai Chí Thọ, Thủ Thiêm, TP.Thủ Đức",
    area_m2: 142,
    bedrooms: 3,
    bathrooms: 3,
    floor: 28,
    furnished: "full",
    price_monthly: 75000000,
    deposit_months: 2,
    service_fee: 2200000,
    min_lease_months: 12,
    amenities: ["Hồ bơi vô cực 50m", "Gym Equinox", "Sky garden", "Concierge", "Hầm xe", "Movie room"],
    short_description: "Căn hộ hàng hiệu Thủ Thiêm, view trực diện Landmark 81 và sông SG.",
    description:
      "The River Thủ Thiêm — quần thể căn hộ siêu sang của City Garden. Căn góc 3PN, 2 view, nội thất Boffi, bếp Gaggenau. Lối sống resort 5 sao.",
    hero_image:
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1600&q=80",
    images: [
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1600&q=80",
    ],
    is_featured: true,
  },
  {
    slug: "masteri-thao-dien-2pn-full",
    name: "Masteri Thảo Điền — 2PN full nội thất, view sông",
    district: "quan-2-thu-duc",
    type: "2pn",
    building: "Masteri Thảo Điền T3",
    address: "159 Xa lộ Hà Nội, Thảo Điền, TP.Thủ Đức",
    area_m2: 72,
    bedrooms: 2,
    bathrooms: 2,
    floor: 16,
    furnished: "full",
    price_monthly: 24000000,
    deposit_months: 2,
    service_fee: 1100000,
    min_lease_months: 6,
    amenities: ["Hồ bơi", "Gym", "Vincom Mega Mall ngay tầng 1", "Bảo vệ 24/7", "BBQ rooftop"],
    short_description: "Căn 2PN cực dễ ở, nằm ngay metro Bến Thành — Suối Tiên (ga An Phú).",
    description:
      "Masteri Thảo Điền T3, căn góc 2 view, full nội thất gỗ óc chó, giường Hàn Quốc, máy giặt + máy sấy. Đối diện Vincom Mega Mall.",
    hero_image:
      "https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1600&q=80",
    images: [
      "https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1600&q=80",
    ],
    is_featured: true,
  },
  {
    slug: "diamond-island-2pn-resort",
    name: "Đảo Kim Cương — 2PN resort-style, view hồ bơi 1.4ha",
    district: "quan-2-thu-duc",
    type: "2pn",
    building: "Diamond Island Bahamas",
    address: "1 Trần Não, P. Bình Trưng Tây, TP.Thủ Đức",
    area_m2: 92,
    bedrooms: 2,
    bathrooms: 2,
    floor: 12,
    furnished: "full",
    price_monthly: 32000000,
    deposit_months: 2,
    service_fee: 1300000,
    min_lease_months: 12,
    amenities: ["Hồ bơi 1.4ha lớn nhất VN", "5 hồ bơi chuyên đề", "Sân tennis", "Bến du thuyền", "Vườn nhiệt đới"],
    short_description: "Sống như nghỉ dưỡng giữa lòng thành phố — 5 hồ bơi & vườn nhiệt đới ngay sân nhà.",
    description:
      "Diamond Island là một trong những khu căn hộ resort đẹp nhất Đông Nam Á. Căn Bahamas 2PN tầng vừa, view hồ bơi vô cực và sông Sài Gòn.",
    hero_image:
      "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1600&q=80",
    images: [
      "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1600&q=80",
    ],
  },
  {
    slug: "estella-heights-1pn-tien-nghi",
    name: "Estella Heights — 1PN tiện nghi, gần BIS",
    district: "quan-2-thu-duc",
    type: "1pn",
    building: "Estella Heights",
    address: "88 Song Hành, Xa lộ Hà Nội, An Phú, TP.Thủ Đức",
    area_m2: 64,
    bedrooms: 1,
    bathrooms: 1,
    floor: 9,
    furnished: "full",
    price_monthly: 18000000,
    deposit_months: 2,
    service_fee: 950000,
    min_lease_months: 6,
    amenities: ["Hồ bơi", "Gym", "Trường BIS gần", "Estella Place mall", "Sân chơi trẻ em"],
    short_description: "1PN rộng rãi 64m², gần BIS HCMC, ISHCMC, phù hợp gia đình 1 con.",
    description:
      "Estella Heights là quần thể yên tĩnh do Keppel Land phát triển. 1PN tầng vừa, full nội thất, ban công lớn nhìn ra sân vườn.",
    hero_image:
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1600&q=80",
    images: [
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1600&q=80",
    ],
  },

  // ====== Q7 — PHÚ MỸ HƯNG ======
  {
    slug: "scenic-valley-pmh-2pn",
    name: "Scenic Valley PMH — 2PN view công viên",
    district: "quan-7-phu-my-hung",
    type: "2pn",
    building: "Scenic Valley 1",
    address: "Phú Mỹ Hưng, Q.7",
    area_m2: 80,
    bedrooms: 2,
    bathrooms: 2,
    floor: 11,
    furnished: "full",
    price_monthly: 21000000,
    deposit_months: 2,
    service_fee: 1000000,
    min_lease_months: 6,
    amenities: ["Hồ bơi", "Gym", "Công viên Hồ Bán Nguyệt", "Crescent Mall", "Trường RMIT, SSIS"],
    short_description: "Căn 2PN sáng, view công viên xanh, sát Crescent Mall.",
    description:
      "Scenic Valley PMH do Phú Mỹ Hưng phát triển — chuẩn Singapore. Căn 2PN 80m², bếp Á-Âu riêng, full nội thất gỗ tự nhiên.",
    hero_image:
      "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1600&q=80",
    images: [
      "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1600&q=80",
    ],
    is_featured: true,
  },
  {
    slug: "midtown-m6-3pn-cao-cap",
    name: "Midtown M6 — 3PN cao cấp, view Hồ Bán Nguyệt",
    district: "quan-7-phu-my-hung",
    type: "3pn",
    building: "Midtown M6",
    address: "Phú Mỹ Hưng, Q.7",
    area_m2: 120,
    bedrooms: 3,
    bathrooms: 2,
    floor: 18,
    furnished: "full",
    price_monthly: 38000000,
    deposit_months: 2,
    service_fee: 1500000,
    min_lease_months: 12,
    amenities: ["Hồ bơi tràn bờ", "Gym", "Sân tennis", "Phòng yoga", "Sky garden", "Bãi đỗ rộng"],
    short_description: "3PN view trực diện hồ Bán Nguyệt, không gian sống trong xanh chuẩn quốc tế.",
    description:
      "Midtown là khu hợp tác giữa Phú Mỹ Hưng và 4 tập đoàn Nhật Bản. M6 cao 35 tầng, căn 3PN 120m², bếp Hafele, máy giặt sấy Bosch.",
    hero_image:
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1600&q=80",
    images: [
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=80",
    ],
  },
  {
    slug: "sunrise-city-1pn-deal-tot",
    name: "Sunrise City — 1PN deal tốt, gần Lotte",
    district: "quan-7-phu-my-hung",
    type: "1pn",
    building: "Sunrise City North",
    address: "23 Nguyễn Hữu Thọ, Q.7",
    area_m2: 56,
    bedrooms: 1,
    bathrooms: 1,
    floor: 14,
    furnished: "basic",
    price_monthly: 12000000,
    deposit_months: 2,
    service_fee: 700000,
    min_lease_months: 6,
    amenities: ["Hồ bơi", "Gym", "Lotte Mart", "CGV", "An ninh 24/7"],
    short_description: "1PN giá tốt, đầy đủ tiện ích, dưới chân Lotte Mart Q.7.",
    description:
      "Sunrise City là một trong những khu căn hộ lâu đời, ổn định nhất Q.7. Căn 1PN tầng trung, có nội thất cơ bản: máy lạnh, bếp, máy giặt, tủ lạnh.",
    hero_image:
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1600&q=80",
    images: [
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1600&q=80",
    ],
  },
  {
    slug: "happy-residence-pmh-officetel",
    name: "Happy Residence — Officetel kiểu Nhật, đa năng",
    district: "quan-7-phu-my-hung",
    type: "officetel",
    building: "Happy Residence Premier",
    address: "Phú Mỹ Hưng, Q.7",
    area_m2: 42,
    bedrooms: 1,
    bathrooms: 1,
    floor: 7,
    furnished: "full",
    price_monthly: 11000000,
    deposit_months: 2,
    service_fee: 600000,
    min_lease_months: 6,
    amenities: ["Hồ bơi", "Gym mini", "Bảo vệ 24/7", "Co-working space", "Cafe sảnh"],
    short_description: "Officetel 42m² thiết kế kiểu Nhật, vừa làm việc vừa ở rất tiện.",
    description:
      "Căn officetel ở Happy Residence Premier — phong cách Nhật, có gác lửng, full nội thất tối giản. Phù hợp freelancer, startup, expat trẻ.",
    hero_image:
      "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1600&q=80",
    images: [
      "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1600&q=80",
    ],
  },

  // ====== BÌNH THẠNH ======
  {
    slug: "landmark-81-2pn-tang-cao",
    name: "Vinhomes Landmark 81 — 2PN tầng cao, view sông",
    district: "binh-thanh",
    type: "2pn",
    building: "Landmark 81",
    address: "720A Điện Biên Phủ, P.22, Bình Thạnh",
    area_m2: 95,
    bedrooms: 2,
    bathrooms: 2,
    floor: 50,
    furnished: "full",
    price_monthly: 65000000,
    deposit_months: 2,
    service_fee: 2500000,
    min_lease_months: 12,
    amenities: ["Hồ bơi tràn bờ tầng 56", "Vincom mall", "Observatory deck", "Concierge", "Spa", "Park 14ha"],
    short_description: "Căn hộ tại toà nhà cao nhất Việt Nam, view triệu đô sông Sài Gòn và toàn TP.",
    description:
      "Landmark 81 — biểu tượng Sài Gòn. Căn 2PN tầng cao, sàn marble, bếp Hafele Đức, full nội thất Italy. Chọn lựa cao cấp nhất Bình Thạnh.",
    hero_image:
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1600&q=80",
    images: [
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=80",
    ],
    is_featured: true,
    is_hero: true,
  },
  {
    slug: "vinhomes-central-park-park-3-2pn",
    name: "Vinhomes Central Park — 2PN P3 view park",
    district: "binh-thanh",
    type: "2pn",
    building: "Park 3 — Vinhomes Central Park",
    address: "208 Nguyễn Hữu Cảnh, P.22, Bình Thạnh",
    area_m2: 76,
    bedrooms: 2,
    bathrooms: 2,
    floor: 17,
    furnished: "full",
    price_monthly: 23000000,
    deposit_months: 2,
    service_fee: 1100000,
    min_lease_months: 6,
    amenities: ["Hồ bơi", "Gym", "Vincom Mall", "Park 14ha", "BIS school nội khu", "Bến du thuyền"],
    short_description: "Căn 2PN dễ ở nhất Bình Thạnh, view công viên 14ha, đi 5 phút sang Q.1.",
    description:
      "Park 3 nằm ngay công viên, căn 2PN 76m² tầng vừa, view công viên xanh mát. Full nội thất Vinhomes chuẩn, mới mới mỗi 6 tháng.",
    hero_image:
      "https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1600&q=80",
    images: [
      "https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1600&q=80",
    ],
    is_featured: true,
  },
  {
    slug: "the-manor-binh-thanh-1pn",
    name: "The Manor — 1PN cổ điển, view Saigon Pearl",
    district: "binh-thanh",
    type: "1pn",
    building: "The Manor 2",
    address: "91 Nguyễn Hữu Cảnh, P.22, Bình Thạnh",
    area_m2: 60,
    bedrooms: 1,
    bathrooms: 1,
    floor: 13,
    furnished: "full",
    price_monthly: 15000000,
    deposit_months: 2,
    service_fee: 800000,
    min_lease_months: 6,
    amenities: ["Hồ bơi", "Gym", "Café sảnh", "Trung tâm thương mại", "Sân tennis"],
    short_description: "Căn 1PN phong cách Tây Âu, ban công lớn, không gian thoáng.",
    description:
      "The Manor mang phong cách kiến trúc Pháp cổ điển, là một trong những khu căn hộ hạng A đầu tiên ở Bình Thạnh. Căn 1PN 60m², full nội thất ấm cúng.",
    hero_image:
      "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1600&q=80",
    images: [
      "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1600&q=80",
    ],
  },
  {
    slug: "city-garden-binh-thanh-3pn-duplex",
    name: "City Garden — Duplex 3PN ban công lớn",
    district: "binh-thanh",
    type: "duplex",
    building: "City Garden Phase 2",
    address: "59 Ngô Tất Tố, P.21, Bình Thạnh",
    area_m2: 165,
    bedrooms: 3,
    bathrooms: 3,
    floor: 19,
    furnished: "full",
    price_monthly: 55000000,
    deposit_months: 2,
    service_fee: 2000000,
    min_lease_months: 12,
    amenities: ["Hồ bơi tràn bờ", "Spa", "Gym 5 sao", "Sky lounge", "Concierge", "Bãi đỗ rộng"],
    short_description: "Duplex 3PN có sân thượng riêng, không gian sống cá nhân hoá tối đa.",
    description:
      "City Garden là khu compound đẳng cấp với mật độ xây dựng thấp. Duplex 165m² gồm 2 tầng, 3PN + sân thượng riêng có hồ bơi mini cá nhân.",
    hero_image:
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1600&q=80",
    images: [
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=80",
    ],
  },

  // ====== PHÚ NHUẬN — TÂN BÌNH ======
  {
    slug: "the-prince-phu-nhuan-1pn",
    name: "The Prince Residence — 1PN gần sân bay",
    district: "phu-nhuan-tan-binh",
    type: "1pn",
    building: "The Prince Residence",
    address: "17-19-21 Nguyễn Văn Trỗi, Phú Nhuận",
    area_m2: 56,
    bedrooms: 1,
    bathrooms: 1,
    floor: 12,
    furnished: "full",
    price_monthly: 14000000,
    deposit_months: 2,
    service_fee: 750000,
    min_lease_months: 6,
    amenities: ["Hồ bơi", "Gym", "Cafe sảnh", "Bảo vệ 24/7", "Hầm xe máy lạnh"],
    short_description: "Cách sân bay 5 phút, đi Q.1 cũng chỉ 10 phút. Lý tưởng cho người hay đi công tác.",
    description:
      "The Prince do Novaland phát triển, nằm ngay mặt tiền Nguyễn Văn Trỗi. Căn 1PN tầng vừa, full nội thất gỗ tự nhiên + bếp Bosch.",
    hero_image:
      "https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1600&q=80",
    images: [
      "https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1600&q=80",
    ],
  },
  {
    slug: "garden-gate-phu-nhuan-2pn",
    name: "Garden Gate — 2PN cây xanh, gia đình nhỏ",
    district: "phu-nhuan-tan-binh",
    type: "2pn",
    building: "Garden Gate",
    address: "Hoàng Minh Giám, Phú Nhuận",
    area_m2: 76,
    bedrooms: 2,
    bathrooms: 2,
    floor: 10,
    furnished: "full",
    price_monthly: 17000000,
    deposit_months: 2,
    service_fee: 850000,
    min_lease_months: 6,
    amenities: ["Hồ bơi", "Gym", "Vườn trên không", "Trường mầm non nội khu", "Hầm xe rộng"],
    short_description: "Căn 2PN sáng, gần công viên Gia Định, di chuyển thuận tiện.",
    description:
      "Garden Gate do Novaland phát triển, mật độ cây xanh cao. Căn 2PN 76m², ban công view công viên Gia Định.",
    hero_image:
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1600&q=80",
    images: [
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1600&q=80",
    ],
  },
  {
    slug: "newton-residence-tan-binh-2pn",
    name: "Newton Residence — 2PN view sân bay",
    district: "phu-nhuan-tan-binh",
    type: "2pn",
    building: "Newton Residence",
    address: "38 Trương Quốc Dung, Phú Nhuận",
    area_m2: 75,
    bedrooms: 2,
    bathrooms: 2,
    floor: 16,
    furnished: "full",
    price_monthly: 18500000,
    deposit_months: 2,
    service_fee: 900000,
    min_lease_months: 6,
    amenities: ["Hồ bơi", "Gym", "BBQ rooftop", "Bảo vệ 24/7", "Cafe sảnh"],
    short_description: "Căn 2PN view sân bay rất chill về đêm, nội thất trẻ trung.",
    description:
      "Newton Residence được thiết kế bởi kiến trúc sư Singapore. Căn 2PN 75m², full nội thất hiện đại theo tone trắng — gỗ.",
    hero_image:
      "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1600&q=80",
    images: [
      "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1600&q=80",
    ],
  },
  {
    slug: "kingston-residence-1pn-trendy",
    name: "Kingston Residence — 1PN trendy, gần CityLand",
    district: "phu-nhuan-tan-binh",
    type: "1pn",
    building: "Kingston Residence",
    address: "146 Nguyễn Văn Trỗi, Phú Nhuận",
    area_m2: 50,
    bedrooms: 1,
    bathrooms: 1,
    floor: 8,
    furnished: "full",
    price_monthly: 13000000,
    deposit_months: 2,
    service_fee: 700000,
    min_lease_months: 6,
    amenities: ["Hồ bơi", "Gym", "Sky bar", "Spa", "Hầm xe"],
    short_description: "1PN nội thất tối giản kiểu Nhật, view CityLand xanh mát.",
    description:
      "Kingston Residence là dự án compact nhưng chất, do Novaland phát triển. Căn 1PN 50m², thiết kế thông minh, có ban công nhỏ.",
    hero_image:
      "https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1600&q=80",
    images: [
      "https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1600&q=80",
    ],
  },

  // ====== THỦ ĐỨC — VINHOMES GRAND PARK ======
  {
    slug: "vinhomes-grand-park-s2-2pn",
    name: "Vinhomes Grand Park S2 — 2PN view park ánh sáng",
    district: "thu-duc-vinhomes-grand-park",
    type: "2pn",
    building: "S2.05 — Vinhomes Grand Park",
    address: "Nguyễn Xiển, P. Long Bình, TP.Thủ Đức",
    area_m2: 70,
    bedrooms: 2,
    bathrooms: 2,
    floor: 22,
    furnished: "full",
    price_monthly: 13500000,
    deposit_months: 2,
    service_fee: 850000,
    min_lease_months: 6,
    amenities: ["Park ánh sáng 36ha", "Hồ bơi", "Gym", "Vincom mall", "BIS school", "Bus nội khu"],
    short_description: "2PN giá tốt nhất khu Grand Park, view park ánh sáng cực đẹp về đêm.",
    description:
      "Vinhomes Grand Park là đại đô thị 271ha do Vinhomes phát triển. Căn 2PN 70m², full nội thất chuẩn Vinhomes, ban công view park.",
    hero_image:
      "https://images.unsplash.com/photo-1460317442991-0ec209397118?auto=format&fit=crop&w=1600&q=80",
    images: [
      "https://images.unsplash.com/photo-1460317442991-0ec209397118?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1600&q=80",
    ],
    is_featured: true,
  },
  {
    slug: "the-origami-grand-park-1pn",
    name: "The Origami — 1PN phong cách Nhật, giá tốt",
    district: "thu-duc-vinhomes-grand-park",
    type: "1pn",
    building: "Origami O1 — Grand Park",
    address: "Nguyễn Xiển, P. Long Bình, TP.Thủ Đức",
    area_m2: 50,
    bedrooms: 1,
    bathrooms: 1,
    floor: 15,
    furnished: "full",
    price_monthly: 9500000,
    deposit_months: 2,
    service_fee: 600000,
    min_lease_months: 6,
    amenities: ["Vườn Nhật Zen", "Hồ bơi", "Gym", "Park ánh sáng", "Vincom mall"],
    short_description: "1PN giá tốt nhất Thủ Đức, phong cách Nhật, đầy đủ tiện ích đại đô thị.",
    description:
      "The Origami nằm trong phân khu Origami của Vinhomes Grand Park, lấy cảm hứng Nhật Bản. Căn 1PN 50m², full nội thất, ban công nhỏ.",
    hero_image:
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1600&q=80",
    images: [
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1600&q=80",
    ],
  },
  {
    slug: "the-rainbow-grand-park-3pn-gd",
    name: "The Rainbow — 3PN gia đình, view nội khu",
    district: "thu-duc-vinhomes-grand-park",
    type: "3pn",
    building: "Rainbow S5 — Grand Park",
    address: "Nguyễn Xiển, P. Long Bình, TP.Thủ Đức",
    area_m2: 81,
    bedrooms: 3,
    bathrooms: 2,
    floor: 11,
    furnished: "full",
    price_monthly: 14500000,
    deposit_months: 2,
    service_fee: 800000,
    min_lease_months: 12,
    amenities: ["Park ánh sáng", "Hồ bơi", "Gym", "Vincom mall", "BIS school", "Bus nội khu"],
    short_description: "3PN cho gia đình 3-4 người, ngân sách hợp lý, đủ tiện ích đại đô thị.",
    description:
      "Rainbow là phân khu nhiều màu sắc tươi vui ở Grand Park. Căn 3PN 81m², full nội thất, đủ chỗ cho 1 gia đình 4 người.",
    hero_image:
      "https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1600&q=80",
    images: [
      "https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1600&q=80",
    ],
  },
  {
    slug: "the-beverly-2pn-tien-nghi",
    name: "The Beverly — 2PN cao cấp Grand Park, hoàn thiện cao cấp",
    district: "thu-duc-vinhomes-grand-park",
    type: "2pn",
    building: "Beverly Solari — Grand Park",
    address: "Nguyễn Xiển, P. Long Bình, TP.Thủ Đức",
    area_m2: 80,
    bedrooms: 2,
    bathrooms: 2,
    floor: 30,
    furnished: "full",
    price_monthly: 18000000,
    deposit_months: 2,
    service_fee: 1100000,
    min_lease_months: 12,
    amenities: ["Sky pool tầng 56", "Vườn trên không", "Gym 5 sao", "Concierge", "Vincom mall"],
    short_description: "Phân khu cao cấp nhất Grand Park, view cảnh quan Vinhomes 271ha.",
    description:
      "The Beverly là phân khu hạng A của Grand Park, hoàn thiện cao cấp. Căn 2PN tầng cao, view park, full nội thất gỗ óc chó.",
    hero_image:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=80",
    images: [
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1600&q=80",
    ],
  },
];

async function seedAdmin() {
  const username = process.env.ADMIN_USERNAME || "admin";
  const password = process.env.ADMIN_PASSWORD || "admin@homi";
  const hash = await bcrypt.hash(password, 10);

  await sql(
    `INSERT INTO admins (username, password_hash) VALUES ($1, $2)
     ON CONFLICT (username) DO UPDATE SET password_hash = EXCLUDED.password_hash`,
    [username, hash]
  );
  console.log(`[seed] admin ✓ ${username}`);
}

async function seedDistricts() {
  for (const d of districts) {
    await sql(
      `INSERT INTO districts (slug, name, description, image, sort_order)
       VALUES ($1,$2,$3,$4,$5)
       ON CONFLICT (slug) DO UPDATE SET
         name = EXCLUDED.name,
         description = EXCLUDED.description,
         image = EXCLUDED.image,
         sort_order = EXCLUDED.sort_order,
         updated_at = NOW()`,
      [d.slug, d.name, d.description, d.image, d.sort_order]
    );
  }
  console.log(`[seed] districts ✓ ${districts.length}`);
}

async function seedApartments() {
  // tải map slug -> id
  const rows = await sql(`SELECT id, slug FROM districts`, []);
  const map = new Map(rows.map((r) => [r.slug, r.id]));

  for (const a of apartments) {
    const districtId = map.get(a.district);
    if (!districtId) {
      console.warn(`[seed] ⚠️  Bỏ qua ${a.slug} — không tìm thấy district ${a.district}`);
      continue;
    }
    await sql(
      `INSERT INTO apartments (
         slug, name, district_id, type, building, address,
         area_m2, bedrooms, bathrooms, floor, furnished,
         price_monthly, deposit_months, service_fee, min_lease_months,
         amenities, description, short_description,
         hero_image, images,
         status, is_featured, is_hero
       )
       VALUES (
         $1,$2,$3,$4,$5,$6,
         $7,$8,$9,$10,$11,
         $12,$13,$14,$15,
         $16,$17,$18,
         $19,$20,
         'available',$21,$22
       )
       ON CONFLICT (slug) DO UPDATE SET
         name = EXCLUDED.name,
         district_id = EXCLUDED.district_id,
         type = EXCLUDED.type,
         building = EXCLUDED.building,
         address = EXCLUDED.address,
         area_m2 = EXCLUDED.area_m2,
         bedrooms = EXCLUDED.bedrooms,
         bathrooms = EXCLUDED.bathrooms,
         floor = EXCLUDED.floor,
         furnished = EXCLUDED.furnished,
         price_monthly = EXCLUDED.price_monthly,
         deposit_months = EXCLUDED.deposit_months,
         service_fee = EXCLUDED.service_fee,
         min_lease_months = EXCLUDED.min_lease_months,
         amenities = EXCLUDED.amenities,
         description = EXCLUDED.description,
         short_description = EXCLUDED.short_description,
         hero_image = EXCLUDED.hero_image,
         images = EXCLUDED.images,
         is_featured = EXCLUDED.is_featured,
         is_hero = EXCLUDED.is_hero,
         updated_at = NOW()`,
      [
        a.slug,
        a.name,
        districtId,
        a.type,
        a.building || null,
        a.address || null,
        a.area_m2 || null,
        a.bedrooms ?? 1,
        a.bathrooms ?? 1,
        a.floor || null,
        a.furnished || "full",
        a.price_monthly,
        a.deposit_months ?? 2,
        a.service_fee ?? 0,
        a.min_lease_months ?? 6,
        a.amenities || [],
        a.description || null,
        a.short_description || null,
        a.hero_image || (a.images && a.images[0]) || null,
        a.images || [],
        !!a.is_featured,
        !!a.is_hero,
      ]
    );
  }
  console.log(`[seed] apartments ✓ ${apartments.length}`);
}

async function main() {
  if (!process.env.DATABASE_URL) {
    console.error("[seed] Thiếu DATABASE_URL trong .env");
    process.exit(1);
  }
  await seedAdmin();
  await seedDistricts();
  await seedApartments();
  console.log("[seed] Done.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
