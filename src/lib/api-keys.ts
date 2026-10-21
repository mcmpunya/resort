/**
 * API key generation & verification for the public /api/v1 surface.
 * Keys are stored as SHA-256 hashes; only the prefix is stored in clear
 * so admins can identify keys without being able to use them.
 */
import * as crypto from "crypto";
import { db } from "@/lib/db";

export function sha256(value: string): string {
  return crypto.createHash("sha256").update(value).digest("hex");
}

export function generateApiKey(): { key: string; hash: string; prefix: string } {
  const key = `osk_live_${crypto.randomBytes(16).toString("hex")}`;
  return { key, hash: sha256(key), prefix: key.slice(0, 12) };
}

export function extractApiKey(headers: Headers): string | null {
  const direct = headers.get("x-api-key");
  if (direct) return direct.trim();
  const auth = headers.get("authorization");
  if (auth?.toLowerCase().startsWith("bearer ")) return auth.slice(7).trim();
  return null;
}

export async function verifyApiKey(key: string) {
  const record = await db.apiKey.findUnique({ where: { keyHash: sha256(key) } });
  if (!record || !record.active) return null;
  // fire-and-forget last-used touch
  db.apiKey
    .update({ where: { id: record.id }, data: { lastUsedAt: new Date() } })
    .catch(() => {});
  return record;
}
