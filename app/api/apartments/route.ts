import { NextRequest } from "next/server";
import { getApartments } from "@/lib/data";
import { sql } from "@/lib/server/db";
import { requireAuth } from "@/lib/server/auth";
import { badRequest, created, ok, serverError, unauthorized } from "@/lib/server/http";
import { slugify } from "@/lib/utils/slug";
import { sanitizeRichText } from "@/lib/utils/sanitize";
import { revalidatePath } from "next/cache";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const data = await getApartments({
      district: sp.get("district") || undefined,
      type: sp.get("type") || undefined,
      q: sp.get("q") || undefined,
      bedrooms: sp.get("bedrooms") ? Number(sp.get("bedrooms")) : undefined,
      minPrice: sp.get("minPrice") ? Number(sp.get("minPrice")) : undefined,
      maxPrice: sp.get("maxPrice") ? Number(sp.get("maxPrice")) : undefined,
      sort: (sp.get("sort") as never) || undefined,
      status: (sp.get("status") as never) || undefined,
      limit: sp.get("limit") ? Number(sp.get("limit")) : undefined,
    });
    return ok(data);
  } catch (err) {
    return serverError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const u = requireAuth(req);
    if (!u) return unauthorized();
    const body = await req.json().catch(() => ({}));
    const name = String(body?.name || "").trim();
    if (!name) return badRequest("Tên căn hộ là bắt buộc.");
    if (!body?.district_id) return badRequest("Vui lòng chọn khu vực.");
    if (!body?.price_monthly || +body.price_monthly <= 0) {
      return badRequest("Giá thuê phải lớn hơn 0.");
    }

    const slug = (body?.slug && String(body.slug).trim()) || slugify(name);
    if (!slug) return badRequest("Slug không hợp lệ.");

    const rows = await sql.query(
      `INSERT INTO apartments (
         slug, name, district_id, type, building, address,
         area_m2, bedrooms, bathrooms, floor, furnished,
         price_monthly, deposit_months, service_fee, electricity_rate, water_rate, min_lease_months,
         amenities, description, short_description,
         hero_image, images,
         status, is_featured, is_hero,
         available_from, contact_phone
       )
       VALUES (
         $1,$2,$3,$4,$5,$6,
         $7,$8,$9,$10,$11,
         $12,$13,$14,$15,$16,$17,
         $18,$19,$20,
         $21,$22,
         $23,$24,$25,
         $26,$27
       )
       RETURNING *`,
      [
        slug,
        name,
        Number(body.district_id),
        body?.type || "2pn",
        body?.building || null,
        body?.address || null,
        body?.area_m2 ? Number(body.area_m2) : null,
        body?.bedrooms ? Number(body.bedrooms) : 1,
        body?.bathrooms ? Number(body.bathrooms) : 1,
        body?.floor ? Number(body.floor) : null,
        body?.furnished || "full",
        Number(body.price_monthly),
        body?.deposit_months ? Number(body.deposit_months) : 2,
        body?.service_fee ? Number(body.service_fee) : 0,
        body?.electricity_rate ? Number(body.electricity_rate) : 0,
        body?.water_rate ? Number(body.water_rate) : 0,
        body?.min_lease_months ? Number(body.min_lease_months) : 6,
        Array.isArray(body?.amenities) ? body.amenities : [],
        sanitizeRichText(body?.description) || null,
        body?.short_description || null,
        body?.hero_image ||
          (Array.isArray(body?.images) && body.images[0]) ||
          null,
        Array.isArray(body?.images) ? body.images : [],
        body?.status || "available",
        !!body?.is_featured,
        !!body?.is_hero,
        body?.available_from || null,
        body?.contact_phone || null,
      ]
    );
    revalidatePath("/");
    revalidatePath("/can-ho");
    return created(rows[0]);
  } catch (err) {
    return serverError(err);
  }
}
