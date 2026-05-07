import { NextRequest } from "next/server";
import { sql } from "@/lib/server/db";
import { requireAuth } from "@/lib/server/auth";
import { badRequest, created, ok, serverError, unauthorized } from "@/lib/server/http";
import { slugify } from "@/lib/utils/slug";
import { revalidatePath } from "next/cache";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  try {
    const rows = await sql.query(
      `SELECT d.*,
        (SELECT COUNT(*)::int FROM apartments a WHERE a.district_id = d.id AND a.status = 'available') AS apartment_count
       FROM districts d
       ORDER BY d.sort_order ASC, d.id ASC`
    );
    return ok(rows);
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
    if (!name) return badRequest("Tên khu vực là bắt buộc.");
    const slug = (body?.slug && String(body.slug).trim()) || slugify(name);
    if (!slug) return badRequest("Slug không hợp lệ.");

    const rows = await sql.query(
      `INSERT INTO districts (slug, name, city, description, image, sort_order)
       VALUES ($1,$2,$3,$4,$5,$6)
       RETURNING *`,
      [
        slug,
        name,
        body?.city || "TP.HCM",
        body?.description || null,
        body?.image || null,
        Number.isFinite(+body?.sort_order) ? +body.sort_order : 0,
      ]
    );
    revalidatePath("/");
    revalidatePath("/can-ho");
    return created(rows[0]);
  } catch (err) {
    return serverError(err);
  }
}
