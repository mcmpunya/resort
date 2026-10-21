import { checkAvailability, getRoomBySlug } from "@/lib/server/rooms";
import { guardV1, rateHeadersOf } from "@/lib/server/v1-guard";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const guard = await guardV1(req);
  if ("response" in guard) return guard.response;

  const url = new URL(req.url);
  const slug = url.searchParams.get("room");
  const checkIn = url.searchParams.get("checkIn");
  const checkOut = url.searchParams.get("checkOut");

  if (!slug || !checkIn || !checkOut) {
    return NextResponse.json(
      { error: "Query params room, checkIn, checkOut are required (yyyy-mm-dd)" },
      { status: 400 }
    );
  }
  const room = await getRoomBySlug(slug);
  if (!room) return NextResponse.json({ error: "Room not found" }, { status: 404 });

  const nights = (new Date(checkOut).getTime() - new Date(checkIn).getTime()) / 86_400_000;
  if (!Number.isFinite(nights) || nights < 1 || nights > 30) {
    return NextResponse.json({ error: "Invalid range: 1–30 nights, checkOut after checkIn" }, { status: 400 });
  }

  const availability = await checkAvailability(room.id, checkIn.slice(0, 10), checkOut.slice(0, 10));
  return NextResponse.json({ room: slug, checkIn, checkOut, ...availability }, { headers: rateHeadersOf(guard.key) });
}
