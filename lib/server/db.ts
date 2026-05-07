import { neon, NeonQueryFunction } from "@neondatabase/serverless";

let _client: NeonQueryFunction<false, false> | null = null;

export function getSql(): NeonQueryFunction<false, false> {
  if (_client) return _client;
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL chưa được cấu hình. Hãy thêm vào .env");
  }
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
