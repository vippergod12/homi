import { NextRequest } from "next/server";
import { sql } from "@/lib/server/db";
import { requireAuth } from "@/lib/server/auth";
import {
  badRequest,
  created,
  ok,
  serverError,
  unauthorized,
} from "@/lib/server/http";
import type { ContactSubmission, ContactStatus } from "@/lib/types";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const VN_PHONE_REGEX = /^(0|\+?84)(3|5|7|8|9)\d{8}$/;

function clean(s: unknown, max = 500): string | null {
  if (typeof s !== "string") return null;
  const t = s.trim();
  if (!t) return null;
  return t.length > max ? t.slice(0, max) : t;
}

// ============== POST — gửi liên hệ (public) ==============
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const name = clean(body?.name, 120);
    const phoneRaw = clean(body?.phone, 40);
    const email = clean(body?.email, 120);
    const budget = clean(body?.budget, 80);
    const type = clean(body?.type, 80);
    const district = clean(body?.district, 150);
    const note = clean(body?.note, 2000);
    const source = clean(body?.source, 60) || "lien-he";

    if (!name || name.length < 2) {
      return badRequest("Vui lòng nhập họ tên (≥ 2 ký tự).");
    }
    if (!phoneRaw) {
      return badRequest("Vui lòng nhập số điện thoại.");
    }
    const phone = phoneRaw.replace(/[\s\-().]/g, "");
    if (!VN_PHONE_REGEX.test(phone)) {
      return badRequest("Số điện thoại không hợp lệ. VD: 0987 654 321");
    }

    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
      req.headers.get("x-real-ip") ||
      null;
    const userAgent = req.headers.get("user-agent") || null;

    // Rate limit nhẹ: chống spam — max 3 submission từ cùng IP / 5 phút
    if (ip) {
      const recent = (await sql.query(
        `SELECT COUNT(*)::int AS n FROM contact_submissions
         WHERE ip = $1 AND created_at > NOW() - INTERVAL '5 minutes'`,
        [ip]
      )) as Array<{ n: number }>;
      if (recent[0]?.n >= 3) {
        return badRequest(
          "Bạn đã gửi quá nhiều yêu cầu. Vui lòng đợi vài phút rồi thử lại."
        );
      }
    }

    const rows = (await sql.query(
      `INSERT INTO contact_submissions
        (name, phone, email, budget, type, district, note, ip, user_agent, source)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [name, phone, email, budget, type, district, note, ip, userAgent, source]
    )) as ContactSubmission[];

    return created(rows[0]);
  } catch (err) {
    return serverError(err);
  }
}

// ============== GET — danh sách (admin) ==============
export async function GET(req: NextRequest) {
  try {
    const u = requireAuth(req);
    if (!u) return unauthorized();

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status") || "";
    const q = (searchParams.get("q") || "").trim();
    const limit = Math.min(Number(searchParams.get("limit") || 200), 500);

    const where: string[] = [];
    const params: unknown[] = [];

    if (status && status !== "all") {
      params.push(status);
      where.push(`status = $${params.length}`);
    }
    if (q) {
      params.push(`%${q}%`);
      where.push(
        `(name ILIKE $${params.length} OR phone ILIKE $${params.length} OR email ILIKE $${params.length} OR note ILIKE $${params.length})`
      );
    }

    params.push(limit);
    const rows = (await sql.query(
      `SELECT * FROM contact_submissions
       ${where.length ? "WHERE " + where.join(" AND ") : ""}
       ORDER BY
         CASE WHEN status = 'new' THEN 0 ELSE 1 END,
         created_at DESC
       LIMIT $${params.length}`,
      params
    )) as ContactSubmission[];

    // Trả thêm count theo status để hiển thị badge
    const counts = (await sql.query(
      `SELECT status, COUNT(*)::int AS n FROM contact_submissions GROUP BY status`
    )) as Array<{ status: ContactStatus; n: number }>;

    const summary = counts.reduce(
      (acc, c) => {
        acc[c.status] = c.n;
        acc.total += c.n;
        return acc;
      },
      { new: 0, read: 0, replied: 0, archived: 0, total: 0 } as Record<
        string,
        number
      >
    );

    return ok({ items: rows, summary });
  } catch (err) {
    return serverError(err);
  }
}
