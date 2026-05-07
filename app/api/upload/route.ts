import { NextRequest } from "next/server";
import { put } from "@vercel/blob";
import { requireAuth } from "@/lib/server/auth";
import {
  badRequest,
  ok,
  serverError,
  unauthorized,
} from "@/lib/server/http";
import { slugify } from "@/lib/utils/slug";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_SIZE = 5 * 1024 * 1024; // 5 MB / file
const ALLOWED = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);

export async function POST(req: NextRequest) {
  try {
    const u = requireAuth(req);
    if (!u) return unauthorized();

    const formData = await req.formData();
    const files = formData.getAll("files").filter((f): f is File => f instanceof File);

    if (!files.length) return badRequest("Không có file nào được chọn.");
    if (files.length > 12) return badRequest("Tối đa 12 ảnh / lượt upload.");

    for (const f of files) {
      if (!ALLOWED.has(f.type)) {
        return badRequest(`Định dạng "${f.type}" không hỗ trợ.`);
      }
      if (f.size > MAX_SIZE) {
        return badRequest(
          `File "${f.name}" (${(f.size / 1024 / 1024).toFixed(1)} MB) vượt quá 5 MB.`
        );
      }
    }

    const hasBlobToken = !!process.env.BLOB_READ_WRITE_TOKEN;
    const urls: string[] = [];

    for (const file of files) {
      if (hasBlobToken) {
        const ext = file.name.split(".").pop() || "bin";
        const baseName = slugify(file.name.replace(/\.[^.]+$/, "")) || "image";
        const key = `apartments/${baseName}-${Date.now()}.${ext}`;
        const blob = await put(key, file, {
          access: "public",
          addRandomSuffix: true,
        });
        urls.push(blob.url);
      } else {
        // Fallback dev: trả base64 data URL (dùng được local nhưng không nên dùng prod)
        const buf = Buffer.from(await file.arrayBuffer());
        urls.push(`data:${file.type};base64,${buf.toString("base64")}`);
      }
    }

    return ok({
      urls,
      mode: hasBlobToken ? "vercel-blob" : "data-url",
      count: urls.length,
    });
  } catch (err) {
    return serverError(err);
  }
}
