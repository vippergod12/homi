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
  // Trim whitespace + zero-width chars + BOM
  const cleaned = raw
    .trim()
    .replace(/^\uFEFF/, "") // BOM
    .replace(/[\u200B-\u200D\u2060]/g, ""); // zero-width

  for (let i = 0; i < cleaned.length; i++) {
    const code = cleaned.charCodeAt(i);
    if (code > 0x7f) {
      const char = cleaned[i];
      const hex = "U+" + code.toString(16).toUpperCase().padStart(4, "0");
      throw new Error(
        `DATABASE_URL chứa ký tự không hợp lệ "${char}" (${hex}) tại vị trí ${i}. ` +
          `Connection string PostgreSQL chỉ được dùng ký tự ASCII. ` +
          `Hãy kiểm tra file .env, đảm bảo không có ký tự tiếng Việt / dấu / ký tự ẩn lọt vào.`
      );
    }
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
