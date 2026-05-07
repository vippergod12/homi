# HOMI — Cho thuê căn hộ chung cư cao cấp

> _Sống đúng phong cách của bạn._

Website tuyển chọn & môi giới căn hộ chung cư cao cấp tại TP.HCM theo từng **khu vực**, kèm admin panel CRUD đầy đủ. Bảng màu warm-luxury (sage green + terracotta + cream + ink), bố cục lấy cảm hứng từ các sàn BĐS quốc tế (Compass, Sotheby's Realty, Airbnb Luxe).

- **Frontend**: Next.js 14 (App Router) + TypeScript + ISR 60s
- **Backend**: Next.js Route Handlers `/api/*` (auth + districts + apartments)
- **Database**: Neon (Postgres serverless) qua `@neondatabase/serverless`
- **Auth admin**: JWT lưu `localStorage`, 1 tài khoản admin duy nhất
- **SEO**: Metadata API từng trang, JSON-LD `RealEstateAgent` + `Apartment` + `BreadcrumbList`, sitemap động
- **Deploy**: 1-click trên Vercel
- Khách liên hệ qua **Zalo** hoặc form. Không có giỏ hàng / thanh toán.

---

## Cấu trúc

```
shop_cho_thue_tro/
├── app/
│   ├── layout.tsx              # Root (font Inter + Playfair, metadata, JSON-LD)
│   ├── globals.css             # Theme warm luxury (sage + terracotta + cream)
│   ├── (public)/               # Layout public: Navbar + Footer + FloatingActions
│   │   ├── page.tsx            # Trang chủ (ISR 60s)
│   │   ├── can-ho/
│   │   │   ├── page.tsx        # Danh sách căn hộ + bộ lọc (district/type/price/sort/q)
│   │   │   ├── [slug]/page.tsx # Chi tiết căn hộ + gallery + JSON-LD + Zalo CTA
│   │   │   └── ApartmentFilterBar.tsx
│   │   ├── khu-vuc/[slug]/     # Trang từng khu vực
│   │   ├── dich-vu/
│   │   ├── ve-chung-toi/
│   │   └── lien-he/            # Form → mở Zalo có sẵn nội dung
│   ├── admin/                  # Dashboard + CRUD apartments + CRUD districts
│   │   ├── login/
│   │   ├── apartments/
│   │   ├── districts/
│   │   ├── AdminShell.tsx
│   │   ├── layout.tsx
│   │   └── page.tsx            # Dashboard
│   ├── api/
│   │   ├── auth/{login,me}/
│   │   ├── districts/{[id]}/
│   │   ├── apartments/{[id],featured,hero}/
│   │   └── home/
│   ├── sitemap.ts              # /sitemap.xml động
│   ├── robots.ts               # /robots.txt
│   └── not-found.tsx
├── components/
│   ├── home/                   # Hero, Marquee, DistrictsBento,
│   │                           # FeaturedApartments, Process, Story, Testimonials, BigCTA
│   ├── Navbar.tsx, Footer.tsx, FloatingActions.tsx
│   ├── ApartmentCard.tsx, Modal.tsx, ImagePicker.tsx, TagsInput.tsx
├── lib/
│   ├── data.ts                 # Server-side fetcher (ISR-aware)
│   ├── api-client.ts           # Admin client wrapper
│   ├── types.ts
│   ├── seo/{siteConfig,jsonld}.ts
│   ├── server/{db,auth,http}.ts
│   └── utils/{format,zalo,slug,image}.ts
├── db/schema.sql               # admins, districts, apartments
├── scripts/{init-db,seed}.mjs  # Init schema + seed 6 khu vực + 24 căn hộ mẫu
├── public/favicon.svg
├── next.config.mjs, vercel.json, tsconfig.json, package.json
```

---

## Yêu cầu

- Node.js >= 18.18
- Tài khoản Neon miễn phí: <https://console.neon.tech>

## Cài đặt

```bash
npm install
copy .env.example .env       # Windows
# hoặc: cp .env.example .env  # macOS / Linux
```

Mở `.env` và điền:

| Biến                        | Ý nghĩa                                                                       |
| --------------------------- | ----------------------------------------------------------------------------- |
| `DATABASE_URL`              | Connection string Neon (chọn _Pooled_, có `?sslmode=require`).                |
| `JWT_SECRET`                | Chuỗi ngẫu nhiên ≥ 32 ký tự để ký token admin.                                |
| `ADMIN_USERNAME` / `ADMIN_PASSWORD` | Tài khoản admin sẽ được seed vào DB.                                  |
| `NEXT_PUBLIC_SITE_URL`      | Domain production (vd `https://homi.vn`). Quan trọng cho SEO + sitemap.       |
| `NEXT_PUBLIC_SITE_NAME`     | Tên thương hiệu hiển thị trên site.                                           |
| `NEXT_PUBLIC_ZALO_PHONE`    | SĐT Zalo (vd 0987654321). Dùng cho nút "Chat Zalo".                           |
| `NEXT_PUBLIC_ZALO_URL`      | (Tuỳ chọn) Link Zalo OA đầy đủ.                                               |
| `NEXT_PUBLIC_HOTLINE`       | (Tuỳ chọn) Hotline. Mặc định = ZALO_PHONE.                                    |
| `NEXT_PUBLIC_EMAIL`         | (Tuỳ chọn) Email liên hệ.                                                     |
| `NEXT_PUBLIC_ADDRESS`       | (Tuỳ chọn) Địa chỉ văn phòng hiển thị footer.                                 |

## Khởi tạo database

```bash
npm run db:init     # tạo bảng (districts, apartments, admins)
npm run db:seed     # seed admin + 6 khu vực + 24 căn hộ chung cư cho thuê
```

> Cả hai script có thể chạy lại nhiều lần. `db:init` dùng `IF NOT EXISTS`, `db:seed` dùng `ON CONFLICT DO UPDATE`.

## Chạy local

```bash
npm run dev
```

- Frontend + API: <http://localhost:3000>
- Admin: <http://localhost:3000/admin/login> — đăng nhập bằng `ADMIN_USERNAME` / `ADMIN_PASSWORD`.

---

## Deploy lên Vercel

1. Đẩy code lên GitHub.
2. Vào <https://vercel.com> → **Add New Project** → import repo.
3. Vercel tự nhận diện Next.js (Build Command: `next build`).
4. **Settings → Environment Variables** thêm:
   - `DATABASE_URL`
   - `JWT_SECRET`
   - `NEXT_PUBLIC_SITE_URL` (vd `https://homi.vn`)
   - `NEXT_PUBLIC_SITE_NAME`
   - `NEXT_PUBLIC_ZALO_PHONE` (hoặc `NEXT_PUBLIC_ZALO_URL`)
   - `ADMIN_USERNAME`, `ADMIN_PASSWORD`
5. Bấm **Deploy**.

Sau khi deploy lần đầu, từ máy local chạy `npm run db:init && npm run db:seed` để khởi tạo dữ liệu lên Neon production.

---

## 6 khu vực mặc định + 24 căn hộ seed

- **Q.1 Trung tâm** — The Marq, Saigon Royal, Saigon Pearl, Vinhomes Golden River
- **Q.2 Thảo Điền & Thủ Thiêm** — The River Thủ Thiêm, Masteri Thảo Điền, Diamond Island, Estella Heights
- **Q.7 Phú Mỹ Hưng** — Scenic Valley, Midtown M6, Sunrise City, Happy Residence
- **Bình Thạnh — Landmark 81** — Vinhomes Landmark 81, Vinhomes Central Park, The Manor, City Garden
- **Phú Nhuận — Tân Bình** — The Prince, Garden Gate, Newton Residence, Kingston Residence
- **Thủ Đức — Vinhomes Grand Park** — S2 Sapphire, The Origami, The Rainbow, The Beverly

> Toàn bộ tên dự án và con số mang tính **minh hoạ** — không tham chiếu giao dịch thật.

---

## API Endpoints

| Method | Path                                | Auth  | Mô tả                                       |
| ------ | ----------------------------------- | ----- | ------------------------------------------- |
| POST   | /api/auth/login                     | —     | Đăng nhập admin, trả về JWT                 |
| GET    | /api/auth/me                        | Admin | Thông tin admin                             |
| GET    | /api/districts                      | —     | Danh sách khu vực (kèm `apartment_count`)   |
| POST   | /api/districts                      | Admin | Tạo khu vực                                 |
| GET    | /api/districts/:id                  | —     | Lấy 1 khu vực (id hoặc slug)                |
| PUT    | /api/districts/:id                  | Admin | Cập nhật khu vực                            |
| DELETE | /api/districts/:id                  | Admin | Xoá khu vực (cascade xoá căn hộ)            |
| GET    | /api/apartments?district=&type=&q=… | —     | Danh sách căn hộ có lọc                     |
| POST   | /api/apartments                     | Admin | Tạo căn hộ                                  |
| GET    | /api/apartments/:id                 | —     | Lấy 1 căn hộ (id hoặc slug)                 |
| PUT    | /api/apartments/:id                 | Admin | Cập nhật                                    |
| DELETE | /api/apartments/:id                 | Admin | Xoá                                         |
| GET    | /api/apartments/featured            | —     | Căn hộ được gắn nổi bật                     |
| GET    | /api/apartments/hero                | —     | Căn hộ dùng cho hero trang chủ              |
| GET    | /api/home                           | —     | Bundle dữ liệu trang chủ                    |

Auth: header `Authorization: Bearer <token>`.

---

## Tuỳ biến

- **Đổi tên thương hiệu**: `NEXT_PUBLIC_SITE_NAME` + `lib/seo/siteConfig.ts` (`SITE_TAGLINE`, `SITE_DESCRIPTION`) + logo trong `components/Navbar.tsx` & `Footer.tsx`.
- **Đổi màu chủ đạo**: các CSS variables `--sage-*`, `--terra-*`, `--cream-*`, `--ink-*` ở đầu `app/globals.css`.
- **Thêm khu vực mới**: vào `/admin/districts` bấm "+ Khu vực mới", hoặc sửa file `scripts/seed.mjs`.
- **Thêm trường mới cho căn hộ**: sửa `db/schema.sql` → `lib/types.ts` → form admin (`app/admin/apartments/page.tsx`) → API (`app/api/apartments/**`).
- **Đổi tần suất ISR**: `export const revalidate = 60` trong từng `app/(public)/**/page.tsx`.
- **Thêm admin khác**:
  ```bash
  node -e "console.log(require('bcryptjs').hashSync(process.argv[1], 10))" 'matkhau'
  ```
  Sau đó chạy SQL trên Neon: `INSERT INTO admins (username, password_hash) VALUES ('alice', '<hash>');`

---

## Bản quyền

Mã nguồn tham khảo, phát triển cho thương hiệu giả lập **HOMI**. Tự do sử dụng & chỉnh sửa cho mục đích kinh doanh thật.
