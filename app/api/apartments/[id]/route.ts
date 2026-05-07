import { NextRequest } from "next/server";
import { sql } from "@/lib/server/db";
import { getApartment } from "@/lib/data";
import { requireAuth } from "@/lib/server/auth";
import {
  badRequest,
  notFound,
  ok,
  serverError,
  unauthorized,
} from "@/lib/server/http";
import { slugify } from "@/lib/utils/slug";
import { sanitizeRichText } from "@/lib/utils/sanitize";
import { revalidatePath } from "next/cache";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type Ctx = { params: { id: string } };

export async function GET(_req: NextRequest, { params }: Ctx) {
  try {
    const a = await getApartment(params.id);
    if (!a) return notFound("Không tìm thấy căn hộ.");
    return ok(a);
  } catch (err) {
    return serverError(err);
  }
}

export async function PUT(req: NextRequest, { params }: Ctx) {
  try {
    const u = requireAuth(req);
    if (!u) return unauthorized();
    const a = await getApartment(params.id);
    if (!a) return notFound("Không tìm thấy căn hộ.");

    const body = await req.json().catch(() => ({}));
    const name = body?.name !== undefined ? String(body.name).trim() : a.name;
    if (!name) return badRequest("Tên căn hộ là bắt buộc.");
    const slug =
      body?.slug !== undefined && String(body.slug).trim()
        ? slugify(String(body.slug))
        : a.slug;

    const rows = await sql.query(
      `UPDATE apartments SET
         slug = $1, name = $2, district_id = $3, type = $4, building = $5, address = $6,
         area_m2 = $7, bedrooms = $8, bathrooms = $9, floor = $10, furnished = $11,
         price_monthly = $12, deposit_months = $13, service_fee = $14,
         electricity_rate = $15, water_rate = $16, min_lease_months = $17,
         amenities = $18, description = $19, short_description = $20,
         hero_image = $21, images = $22,
         status = $23, is_featured = $24, is_hero = $25,
         available_from = $26, contact_phone = $27,
         updated_at = NOW()
       WHERE id = $28
       RETURNING *`,
      [
        slug,
        name,
        body?.district_id ? Number(body.district_id) : a.district_id,
        body?.type ?? a.type,
        body?.building ?? a.building,
        body?.address ?? a.address,
        body?.area_m2 ? Number(body.area_m2) : a.area_m2,
        body?.bedrooms !== undefined ? Number(body.bedrooms) : a.bedrooms,
        body?.bathrooms !== undefined ? Number(body.bathrooms) : a.bathrooms,
        body?.floor !== undefined ? Number(body.floor) || null : a.floor,
        body?.furnished ?? a.furnished,
        body?.price_monthly ? Number(body.price_monthly) : a.price_monthly,
        body?.deposit_months !== undefined ? Number(body.deposit_months) : a.deposit_months,
        body?.service_fee !== undefined ? Number(body.service_fee) : a.service_fee,
        body?.electricity_rate !== undefined ? Number(body.electricity_rate) : a.electricity_rate,
        body?.water_rate !== undefined ? Number(body.water_rate) : a.water_rate,
        body?.min_lease_months !== undefined ? Number(body.min_lease_months) : a.min_lease_months,
        Array.isArray(body?.amenities) ? body.amenities : a.amenities,
        body?.description !== undefined
          ? sanitizeRichText(body.description) || null
          : a.description,
        body?.short_description ?? a.short_description,
        body?.hero_image ?? a.hero_image,
        Array.isArray(body?.images) ? body.images : a.images,
        body?.status ?? a.status,
        body?.is_featured !== undefined ? !!body.is_featured : a.is_featured,
        body?.is_hero !== undefined ? !!body.is_hero : a.is_hero,
        body?.available_from ?? a.available_from,
        body?.contact_phone ?? a.contact_phone,
        a.id,
      ]
    );
    revalidatePath("/");
    revalidatePath("/can-ho");
    revalidatePath(`/can-ho/${slug}`);
    if (slug !== a.slug) revalidatePath(`/can-ho/${a.slug}`);
    return ok(rows[0]);
  } catch (err) {
    return serverError(err);
  }
}

export async function DELETE(req: NextRequest, { params }: Ctx) {
  try {
    const u = requireAuth(req);
    if (!u) return unauthorized();
    const a = await getApartment(params.id);
    if (!a) return notFound("Không tìm thấy căn hộ.");
    await sql.query(`DELETE FROM apartments WHERE id = $1`, [a.id]);
    revalidatePath("/");
    revalidatePath("/can-ho");
    return ok({ id: a.id });
  } catch (err) {
    return serverError(err);
  }
}
