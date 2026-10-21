/**
 * Guard for /api/v1/* — verifies API key and enforces per-key rate limits.
 * Returns either the ApiKey record or a NextResponse ready to send.
 */
import { NextResponse } from "next/server";
import { extractApiKey, verifyApiKey } from "@/lib/api-keys";
import { checkRateLimit } from "@/lib/rate-limit";

export type V1Guard = { key: NonNullable<Awaited<ReturnType<typeof verifyApiKey>>> } | { response: NextResponse };

export async function guardV1(req: Request): Promise<V1Guard> {
  const key = extractApiKey(req.headers);
  if (!key) {
    return {
      response: NextResponse.json(
        {
          error: "Missing API key",
          hint: "Provide your key in the x-api-key header or Authorization: Bearer <key>. Create keys in the Admin Console.",
        },
        { status: 401 }
      ),
    };
  }

  const record = await verifyApiKey(key);
  if (!record) {
    return { response: NextResponse.json({ error: "Invalid or revoked API key" }, { status: 401 }) };
  }

  const rl = checkRateLimit(record.id, record.rateLimit);
  const headers = {
    "X-RateLimit-Limit": String(rl.limit),
    "X-RateLimit-Remaining": String(rl.remaining),
    "X-RateLimit-Reset": String(Math.ceil(rl.resetAt / 1000)),
  };

  if (!rl.allowed) {
    return {
      response: NextResponse.json(
        { error: "Rate limit exceeded", retryAfterSec: rl.retryAfterSec },
        { status: 429, headers: { ...headers, "Retry-After": String(rl.retryAfterSec) } }
      ),
    };
  }

  return { key: { ...record, __rateHeaders: headers } as any };
}

export function rateHeadersOf(key: any): Record<string, string> {
  return key?.__rateHeaders ?? {};
}
