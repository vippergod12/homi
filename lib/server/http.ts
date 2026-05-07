import { NextResponse } from "next/server";

export function json<T>(data: T, init?: ResponseInit) {
  return NextResponse.json(data, init);
}

export function ok<T>(data: T) {
  return json({ ok: true, data });
}

export function created<T>(data: T) {
  return json({ ok: true, data }, { status: 201 });
}

export function badRequest(message: string, code = "BAD_REQUEST") {
  return json({ ok: false, error: { code, message } }, { status: 400 });
}

export function unauthorized(message = "Bạn cần đăng nhập") {
  return json({ ok: false, error: { code: "UNAUTHORIZED", message } }, { status: 401 });
}

export function notFound(message = "Không tìm thấy") {
  return json({ ok: false, error: { code: "NOT_FOUND", message } }, { status: 404 });
}

export function serverError(err: unknown) {
  const message = err instanceof Error ? err.message : "Lỗi máy chủ";
  console.error("[api] 500", err);
  return json(
    { ok: false, error: { code: "SERVER_ERROR", message } },
    { status: 500 }
  );
}
