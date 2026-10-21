import { buildQuote } from "@/lib/server/rooms";
import { guardV1, rateHeadersOf } from "@/lib/server/v1-guard";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const guard = await guardV1(req);
  if ("response" in guard) return guard.response;
  try {
    const body = await req.json();
    const result = await buildQuote(body);
    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: result.status, headers: rateHeadersOf(guard.key) });
    }
    return NextResponse.json(
      {
        room: { slug: body.roomSlug, name: result.roomName },
        quote: {
          checkIn: body.checkIn,
          checkOut: body.checkOut,
          nightsCount: result.quote.nightsCount,
          subtotal: result.quote.subtotal,
          total: result.quote.total,
          totalSavings: result.quote.totalSavings,
          totalSurcharges: result.quote.totalSurcharges,
          currency: result.quote.currency,
          avgNightly: result.quote.avgNightly,
          summary: result.quote.summary,
          nights: result.quote.nights,
        },
      },
      { headers: rateHeadersOf(guard.key) }
    );
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? "Quote failed" }, { status: 500 });
  }
}
