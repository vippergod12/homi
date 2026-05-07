import { NextRequest } from "next/server";
import { loginAdmin } from "@/lib/server/auth";
import { badRequest, ok, serverError, unauthorized } from "@/lib/server/http";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const username = String(body?.username || "").trim();
    const password = String(body?.password || "");
    if (!username || !password) {
      return badRequest("Vui lòng nhập tài khoản và mật khẩu.");
    }
    const result = await loginAdmin(username, password);
    if (!result) {
      return unauthorized("Sai tài khoản hoặc mật khẩu.");
    }
    return ok(result);
  } catch (err) {
    return serverError(err);
  }
}
