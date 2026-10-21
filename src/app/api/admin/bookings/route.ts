import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session?.user || (session.user as any).role !== "ADMIN") return null;
  return session;
}

export async function GET() {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Admin only" }, { status: 403 });
  const [bookings, rooms] = await Promise.all([
    db.booking.findMany({
      orderBy: { createdAt: "desc" },
      take: 200,
      include: { room: { select: { nameEn: true, nameMs: true, slug: true } } },
    }),
    db.room.findMany({ select: { id: true, nameEn: true } }),
  ]);

  // 30-day metrics
  const since = new Date(Date.now() - 30 * 86_400_000);
  const recent = bookings.filter((b) => b.createdAt >= since);
  const revenue = recent.reduce((s, b) => s + b.total, 0);
  const totalRooms = rooms.length || 1;
  const nightsSold = recent.reduce((s, b) => s + b.nights, 0);
  const occupancy = Math.min(100, Math.round((nightsSold / (totalRooms * 30)) * 100));
  const avgRate =
    bookings.length > 0
      ? Math.round((bookings.reduce((s, b) => s + (b.nights ? b.total / b.nights : 0), 0) / bookings.length) * 100) / 100
      : 0;

  return NextResponse.json({
    bookings,
    metrics: { revenue, bookings30: recent.length, avgRate, occupancy },
  });
}

export async function PATCH(req: NextRequest) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Admin only" }, { status: 403 });
  try {
    const b = await req.json();
    if (!b.id || !b.status) return NextResponse.json({ error: "id and status required" }, { status: 400 });
    const allowed = ["CONFIRMED", "PENDING", "CHECKED_IN", "COMPLETED", "CANCELLED"];
    if (!allowed.includes(b.status)) return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    const booking = await db.booking.update({ where: { id: b.id }, data: { status: b.status } });
    return NextResponse.json({ booking });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? "Update failed" }, { status: 500 });
  }
}
