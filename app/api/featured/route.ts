import { NextRequest } from "next/server";
import { sql } from "@/lib/server/db";
import { getFeaturedApartmentsForAdmin } from "@/lib/data";
import { requireAuth } from "@/lib/server/auth";
import { badRequest, ok, serverError, unauthorized } from "@/lib/server/http";
import { revalidatePath } from "next/cache";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * GET /api/featured
 * Trả về danh sách căn featured đã sort theo featured_order — dùng cho
 * trang admin /admin/tieu-bieu để hiển thị panel "Đang hiển thị".
 * Public không cần endpoint này (homepage đã dùng getFeaturedApartments).
 */
export async function GET(req: NextRequest) {
  try {
    const u = requireAuth(req);
    if (!u) return unauthorized();
    const data = await getFeaturedApartmentsForAdmin();
    return ok(data);
  } catch (err) {
    return serverError(err);
  }
}

/**
 * PATCH /api/featured
 * Body: { ids: number[] }  — array các apartment id theo thứ tự mong muốn.
 *
 * Logic atomic:
 *   1) Set is_featured = FALSE, featured_order = NULL cho TẤT CẢ căn đang featured.
 *   2) Set is_featured = TRUE, featured_order = (index + 1) cho từng id trong array.
 * → Giải quyết cả 3 trường hợp: thêm mới, bỏ bớt, đổi thứ tự — chỉ trong 1 request.
 */
export async function PATCH(req: NextRequest) {
  try {
    const u = requireAuth(req);
    if (!u) return unauthorized();
    const body = await req.json().catch(() => ({}));
    const ids = Array.isArray(body?.ids) ? body.ids : null;
    if (!ids) return badRequest("Body phải có field 'ids' là một mảng.");
    if (ids.length > 50) {
      return badRequest("Tối đa 50 căn tiêu biểu.");
    }

    // Validate: tất cả là số nguyên dương + không trùng lặp
    const cleanIds: number[] = [];
    const seen = new Set<number>();
    for (const raw of ids) {
      const n = Number(raw);
      if (!Number.isInteger(n) || n <= 0) {
        return badRequest(`ID không hợp lệ: ${raw}`);
      }
      if (seen.has(n)) {
        return badRequest(`ID bị trùng lặp trong danh sách: ${n}`);
      }
      seen.add(n);
      cleanIds.push(n);
    }

    // Bước 1: clear toàn bộ featured hiện tại
    await sql.query(
      `UPDATE apartments SET is_featured = FALSE, featured_order = NULL WHERE is_featured = TRUE`
    );

    // Bước 2: set lại theo thứ tự gửi xuống
    // Chạy tuần tự — Neon HTTP không hỗ trợ transaction multi-statement.
    // Số lượng nhỏ (≤ 50) nên không là vấn đề performance.
    for (let i = 0; i < cleanIds.length; i++) {
      await sql.query(
        `UPDATE apartments
           SET is_featured = TRUE, featured_order = $1, updated_at = NOW()
         WHERE id = $2`,
        [i + 1, cleanIds[i]]
      );
    }

    // Trả về danh sách mới
    const fresh = await getFeaturedApartmentsForAdmin();
    revalidatePath("/");
    revalidatePath("/can-ho");
    return ok({ items: fresh, count: fresh.length });
  } catch (err) {
    return serverError(err);
  }
}
