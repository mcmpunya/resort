import { guardV1, rateHeadersOf } from "@/lib/server/v1-guard";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const guard = await guardV1(req);
  if ("response" in guard) return guard.response;
  const key = guard.key as any;
  return NextResponse.json(
    {
      key: {
        name: key.name,
        prefix: key.prefix,
        rateLimit: key.rateLimit,
        active: key.active,
        lastUsedAt: key.lastUsedAt,
        createdAt: key.createdAt,
        usageLastMinute: key.__rateHeaders ? Number(key.__rateHeaders["X-RateLimit-Limit"]) - Number(key.__rateHeaders["X-RateLimit-Remaining"]) : 0,
      },
    },
    { headers: rateHeadersOf(key) }
  );
}
