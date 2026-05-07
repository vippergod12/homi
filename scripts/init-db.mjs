// Khởi tạo schema cho database Neon
// Chạy: npm run db:init
import "dotenv/config";
import { neon } from "@neondatabase/serverless";
import fs from "node:fs";
import path from "node:path";
import url from "node:url";

const __dirname = path.dirname(url.fileURLToPath(import.meta.url));

async function main() {
  if (!process.env.DATABASE_URL) {
    console.error("[init-db] Thiếu DATABASE_URL trong .env");
    process.exit(1);
  }
  const sql = neon(process.env.DATABASE_URL);
  const schemaPath = path.resolve(__dirname, "../db/schema.sql");
  const schema = fs.readFileSync(schemaPath, "utf8");

  // Tách thành các câu lệnh và chạy tuần tự (Neon HTTP không hỗ trợ multi-statement)
  const statements = schema
    .split(/;\s*\n/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && !s.startsWith("--"));

  for (const stmt of statements) {
    try {
      // Neon serverless: gọi sql(text, params) trực tiếp
      await sql(stmt, []);
    } catch (err) {
      console.error("[init-db] Lỗi khi chạy:", stmt.slice(0, 80), "...");
      throw err;
    }
  }

  console.log(`[init-db] OK — Đã chạy ${statements.length} câu lệnh.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
