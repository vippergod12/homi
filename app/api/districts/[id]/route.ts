import { NextRequest } from "next/server";
import { sql } from "@/lib/server/db";
import { requireAuth } from "@/lib/server/auth";
import {
  badRequest,
  notFound,
  ok,
  serverError,
  unauthorized,
} from "@/lib/server/http";
import { slugify } from "@/lib/utils/slug";
import { revalidatePath } from "next/cache";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type Ctx = { params: { id: string } };

async function findDistrict(idOrSlug: string) {
  const isNumeric = /^\d+$/.test(idOrSlug);
  const rows = await sql.query(
    `SELECT * FROM districts WHERE ${isNumeric ? "id = $1" : "slug = $1"} LIMIT 1`,
    [isNumeric ? Number(idOrSlug) : idOrSlug]
  );
  return rows[0];
}

export async function GET(_req: NextRequest, { params }: Ctx) {
  try {
    const d = await findDistrict(params.id);
    if (!d) return notFound("Không tìm thấy khu vực.");
    return ok(d);
  } catch (err) {
    return serverError(err);
  }
}

export async function PUT(req: NextRequest, { params }: Ctx) {
  try {
    const u = requireAuth(req);
    if (!u) return unauthorized();
    const d = await findDistrict(params.id);
    if (!d) return notFound("Không tìm thấy khu vực.");

    const body = await req.json().catch(() => ({}));
    const name = body?.name !== undefined ? String(body.name).trim() : d.name;
    if (!name) return badRequest("Tên khu vực là bắt buộc.");
    const slug =
      body?.slug !== undefined && String(body.slug).trim()
        ? slugify(String(body.slug))
        : d.slug;

    const rows = await sql.query(
      `UPDATE districts SET
         slug = $1, name = $2, city = $3, description = $4,
         image = $5, sort_order = $6, updated_at = NOW()
       WHERE id = $7
       RETURNING *`,
      [
        slug,
        name,
        body?.city ?? d.city,
        body?.description ?? d.description,
        body?.image ?? d.image,
        Number.isFinite(+body?.sort_order) ? +body.sort_order : d.sort_order,
        d.id,
      ]
    );
    revalidatePath("/");
    revalidatePath("/can-ho");
    revalidatePath(`/khu-vuc/${slug}`);
    return ok(rows[0]);
  } catch (err) {
    return serverError(err);
  }
}

export async function DELETE(req: NextRequest, { params }: Ctx) {
  try {
    const u = requireAuth(req);
    if (!u) return unauthorized();
    const d = await findDistrict(params.id);
    if (!d) return notFound("Không tìm thấy khu vực.");
    await sql.query(`DELETE FROM districts WHERE id = $1`, [d.id]);
    revalidatePath("/");
    revalidatePath("/can-ho");
    return ok({ id: d.id });
  } catch (err) {
    return serverError(err);
  }
}
