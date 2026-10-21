import { getRoomBySlug } from "@/lib/server/rooms";
import { guardV1, rateHeadersOf } from "@/lib/server/v1-guard";
import { NextResponse } from "next/server";

export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const guard = await guardV1(req);
  if ("response" in guard) return guard.response;
  const { slug } = await params;
  const room = await getRoomBySlug(slug);
  if (!room) {
    return NextResponse.json({ error: "Room not found" }, { status: 404 });
  }
  return NextResponse.json(
    {
      room: {
        slug: room.slug,
        name: { en: room.nameEn, ms: room.nameMs },
        tagline: { en: room.taglineEn, ms: room.taglineMs },
        description: { en: room.descEn, ms: room.descMs },
        basePrice: room.basePrice,
        currency: room.currency,
        maxGuests: room.maxGuests,
        bedrooms: room.bedrooms,
        beds: room.beds,
        baths: room.baths,
        sizeSqm: room.sizeSqm,
        images: room.images,
        panoramaImage: room.panoramaImage,
        amenities: { en: room.amenitiesEn, ms: room.amenitiesMs },
        rating: room.rating,
        featured: room.featured,
      },
    },
    { headers: rateHeadersOf(guard.key) }
  );
}
