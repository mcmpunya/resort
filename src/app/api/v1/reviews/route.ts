import { db } from "@/lib/db";
import { guardV1, rateHeadersOf } from "@/lib/server/v1-guard";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const guard = await guardV1(req);
  if ("response" in guard) return guard.response;

  const url = new URL(req.url);
  const slug = url.searchParams.get("room");
  const limit = Math.min(100, Math.max(1, Number(url.searchParams.get("limit")) || 20));

  const reviews = await db.review.findMany({
    where: { approved: true, ...(slug ? { room: { slug } } : {}) },
    orderBy: { createdAt: "desc" },
    take: limit,
    include: { room: { select: { slug: true } } },
  });

  const avg = reviews.length
    ? Math.round((reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) * 10) / 10
    : null;

  return NextResponse.json(
    {
      count: reviews.length,
      average: avg,
      reviews: reviews.map((r) => ({
        room: r.room.slug,
        author: r.authorName,
        rating: r.rating,
        title: r.title,
        comment: r.comment,
        createdAt: r.createdAt,
      })),
    },
    { headers: rateHeadersOf(guard.key) }
  );
}
