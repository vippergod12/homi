import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { sql } from "./db";
import { NextRequest } from "next/server";

const TOKEN_TTL = "7d";

function getSecret() {
  const s = process.env.JWT_SECRET;
  if (!s || s.length < 16) {
    throw new Error("JWT_SECRET chưa được cấu hình hoặc quá ngắn (>=32 ký tự).");
  }
  return s;
}

export interface JwtPayload {
  sub: number;
  username: string;
}

export function signToken(payload: JwtPayload) {
  return jwt.sign(payload, getSecret(), { expiresIn: TOKEN_TTL });
}

export function verifyToken(token: string): JwtPayload | null {
  try {
    const decoded = jwt.verify(token, getSecret()) as unknown as JwtPayload;
    if (decoded && typeof decoded === "object" && "username" in decoded) {
      return decoded;
    }
    return null;
  } catch {
    return null;
  }
}

export function getBearer(req: NextRequest | Request): string | null {
  const auth = req.headers.get("authorization") || req.headers.get("Authorization");
  if (!auth) return null;
  const m = /^Bearer\s+(.+)$/i.exec(auth);
  return m ? m[1].trim() : null;
}

export function requireAuth(req: NextRequest | Request): JwtPayload | null {
  const token = getBearer(req);
  if (!token) return null;
  return verifyToken(token);
}

export async function loginAdmin(username: string, password: string) {
  const rows = (await sql.query(
    `SELECT id, username, password_hash FROM admins WHERE username = $1 LIMIT 1`,
    [username]
  )) as Array<{ id: number; username: string; password_hash: string }>;
  const u = rows[0];
  if (!u) return null;
  const ok = await bcrypt.compare(password, u.password_hash);
  if (!ok) return null;
  const token = signToken({ sub: u.id, username: u.username });
  return { token, user: { id: u.id, username: u.username } };
}
