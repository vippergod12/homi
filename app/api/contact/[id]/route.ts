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
import type { ContactStatus, ContactSubmission } from "@/lib/types";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const VALID_STATUS: ContactStatus[] = ["new", "read", "replied", "archived"];

// ============== GET 1 (admin) ==============
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const u = requireAuth(req);
    if (!u) return unauthorized();
    const id = Number(params.id);
    if (!Number.isFinite(id)) return badRequest("id không hợp lệ.");

    const rows = (await sql.query(
      `SELECT * FROM contact_submissions WHERE id = $1`,
      [id]
    )) as ContactSubmission[];
    const item = rows[0];
    if (!item) return notFound("Không tìm thấy liên hệ.");

    // Auto-mark read khi xem chi tiết lần đầu
    if (item.status === "new") {
      await sql.query(
        `UPDATE contact_submissions SET status = 'read', updated_at = NOW() WHERE id = $1`,
        [id]
      );
      item.status = "read";
    }
    return ok(item);
  } catch (err) {
    return serverError(err);
  }
}

// ============== PATCH (admin) — đổi status ==============
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const u = requireAuth(req);
    if (!u) return unauthorized();
    const id = Number(params.id);
    if (!Number.isFinite(id)) return badRequest("id không hợp lệ.");

    const body = await req.json().catch(() => ({}));
    const status = body?.status as ContactStatus | undefined;
    if (!status || !VALID_STATUS.includes(status)) {
      return badRequest(
        `status phải là: ${VALID_STATUS.join(", ")}`
      );
    }

    const rows = (await sql.query(
      `UPDATE contact_submissions
       SET status = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING *`,
      [status, id]
    )) as ContactSubmission[];
    if (!rows[0]) return notFound("Không tìm thấy liên hệ.");
    return ok(rows[0]);
  } catch (err) {
    return serverError(err);
  }
}

// ============== DELETE (admin) ==============
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const u = requireAuth(req);
    if (!u) return unauthorized();
    const id = Number(params.id);
    if (!Number.isFinite(id)) return badRequest("id không hợp lệ.");

    const rows = (await sql.query(
      `DELETE FROM contact_submissions WHERE id = $1 RETURNING id`,
      [id]
    )) as Array<{ id: number }>;
    if (!rows[0]) return notFound("Không tìm thấy liên hệ.");
    return ok({ id });
  } catch (err) {
    return serverError(err);
  }
}
