import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

/** GET: reviews, optionally by room slug */
export async function GET(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get("room");
  const where = slug
    ? { approved: true, room: { slug } }
    : { approved: true };
  const reviews = await db.review.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { room: { select: { slug: true, nameEn: true, nameMs: true } } },
  });
  return NextResponse.json({ reviews });
}

/** POST: create review (session required) */
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Sign in to write a review" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const { roomSlug, rating, title, comment } = body ?? {};
    if (!roomSlug) return NextResponse.json({ error: "roomSlug required" }, { status: 400 });
    const r = Number(rating);
    if (!Number.isInteger(r) || r < 1 || r > 5) {
      return NextResponse.json({ error: "rating must be 1–5" }, { status: 400 });
    }
    if (!title?.trim() || !comment?.trim()) {
      return NextResponse.json({ error: "title and comment are required" }, { status: 400 });
    }
    const room = await db.room.findUnique({ where: { slug: roomSlug } });
    if (!room) return NextResponse.json({ error: "Room not found" }, { status: 404 });

    const userId = (session.user as any).id as string;
    const review = await db.review.create({
      data: {
        roomId: room.id,
        userId,
        authorName: session.user.name || "Guest",
        rating: r,
        title: title.trim().slice(0, 120),
        comment: comment.trim().slice(0, 2000),
        approved: true,
      },
    });
    return NextResponse.json({ review });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? "Failed to create review" }, { status: 500 });
  }
}
