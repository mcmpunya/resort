import { getRoomBySlug, getHolidays } from "@/lib/server/rooms";
import { db } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const room = await getRoomBySlug(slug);
    if (!room) return NextResponse.json({ error: "Room not found" }, { status: 404 });
    const holidays = await getHolidays();
    const reviews = await db.review.findMany({
      where: { roomId: room.id, approved: true },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
    return NextResponse.json({ room, holidays, reviews });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? "Failed to load room" }, { status: 500 });
  }
}
