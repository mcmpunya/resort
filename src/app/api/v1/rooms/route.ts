import { getRooms } from "@/lib/server/rooms";
import { guardV1, rateHeadersOf } from "@/lib/server/v1-guard";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const guard = await guardV1(req);
  if ("response" in guard) return guard.response;
  const rooms = await getRooms();
  return NextResponse.json(
    {
      count: rooms.length,
      rooms: rooms.map((r) => ({
        slug: r.slug,
        name: { en: r.nameEn, ms: r.nameMs },
        tagline: { en: r.taglineEn, ms: r.taglineMs },
        basePrice: r.basePrice,
        currency: r.currency,
        maxGuests: r.maxGuests,
        bedrooms: r.bedrooms,
        beds: r.beds,
        baths: r.baths,
        sizeSqm: r.sizeSqm,
        images: r.images,
        panoramaImage: r.panoramaImage,
        rating: r.rating,
        featured: r.featured,
      })),
    },
    { headers: rateHeadersOf(guard.key) }
  );
}
