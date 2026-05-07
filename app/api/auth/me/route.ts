import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/server/auth";
import { ok, serverError, unauthorized } from "@/lib/server/http";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  try {
    const u = requireAuth(req);
    if (!u) return unauthorized();
    return ok({ id: u.sub, username: u.username });
  } catch (err) {
    return serverError(err);
  }
}
