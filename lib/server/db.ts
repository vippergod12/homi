import { neon, NeonQueryFunction } from "@neondatabase/serverless";

let _client: NeonQueryFunction<false, false> | null = null;

/**
 * Validate connection string: Neon HTTP driver gửi nguyên DATABASE_URL trong
 * HTTP header `Neon-Connection-String`. HTTP header chỉ chấp nhận ByteString
 * (Latin-1 / 0..255). Nếu URL chứa ký tự Unicode (ví dụ tiếng Việt do paste
 * nhầm hoặc bộ gõ tự động chèn) → fetch sẽ throw "Cannot convert argument to
 * a ByteString". Trim và báo lỗi sớm với thông báo dễ hiểu.
 */
function validateConnectionString(raw: string): string {
  // 1) Cắt mọi thứ từ ký tự xuống dòng đầu tiên trở đi.
  //    Trên Vercel, user đôi khi paste cả block .env vào ô input của 1 biến →
  //    DATABASE_URL sẽ kèm theo các dòng comment phía dưới.
  // 2) Strip BOM, zero-width và bao quanh bằng quote (nếu có).
  let cleaned = raw
    .replace(/^\uFEFF/, "") // BOM ở đầu
    .replace(/[\u200B-\u200D\u2060]/g, ""); // zero-width
  const nlIdx = cleaned.search(/[\r\n]/);
  if (nlIdx >= 0) cleaned = cleaned.slice(0, nlIdx);
  cleaned = cleaned.trim();

  // Nếu user paste cả `DATABASE_URL="..."` thì cố gắng bóc quote/prefix.
  cleaned = cleaned.replace(/^DATABASE_URL\s*=\s*/i, "");
  if (
    (cleaned.startsWith('"') && cleaned.endsWith('"')) ||
    (cleaned.startsWith("'") && cleaned.endsWith("'"))
  ) {
    cleaned = cleaned.slice(1, -1).trim();
  }

  // Validate ASCII — Neon HTTP driver gửi DATABASE_URL trong header,
  // header chỉ chấp nhận ByteString (Latin-1 0..255). Chúng ta nghiêm ngặt
  // hơn 1 chút (chỉ ASCII printable) để tránh paste nhầm tiếng Việt.
  for (let i = 0; i < cleaned.length; i++) {
    const code = cleaned.charCodeAt(i);
    if (code > 0x7f) {
      const char = cleaned[i];
      const hex = "U+" + code.toString(16).toUpperCase().padStart(4, "0");
      throw new Error(
        `DATABASE_URL chứa ký tự không hợp lệ "${char}" (${hex}) tại vị trí ${i}. ` +
          `Connection string PostgreSQL chỉ được dùng ký tự ASCII. ` +
          `Hãy kiểm tra biến môi trường (.env hoặc Vercel Project Settings → Environment Variables), ` +
          `đảm bảo chỉ paste DUY NHẤT chuỗi connection, không kèm comment hay tiếng Việt.`
      );
    }
  }

  if (!/^postgres(?:ql)?:\/\//i.test(cleaned)) {
    throw new Error(
      `DATABASE_URL không bắt đầu bằng "postgres://" hoặc "postgresql://" — ` +
        `giá trị nhận được: "${cleaned.slice(0, 40)}…"`
    );
  }
  return cleaned;
}

export function getSql(): NeonQueryFunction<false, false> {
  if (_client) return _client;
  const raw = process.env.DATABASE_URL;
  if (!raw) {
    throw new Error("DATABASE_URL chưa được cấu hình. Hãy thêm vào .env");
  }
  const url = validateConnectionString(raw);
  _client = neon(url);
  return _client;
}

/**
 * Thi hành câu lệnh SQL có tham số ($1, $2, ...).
 * Theo doc Neon serverless: gọi sql(text, params) trực tiếp như một hàm thường.
 *   const rows = await sql("SELECT $1 || ' ' || $2", [a, b]);
 */
export async function dbQuery<T = Record<string, unknown>>(
  text: string,
  params: unknown[] = []
): Promise<T[]> {
  const client = getSql();
  // neon's callable signature accepts (text, params) at runtime
  const rows = await (client as unknown as (
    t: string,
    p: unknown[]
  ) => Promise<unknown>)(text, params);
  return rows as T[];
}

// Đối tượng wrapper để các nơi cũ vẫn xài sql.query(text, params) được.
export const sql = {
  query: dbQuery,
} as { query: typeof dbQuery };
