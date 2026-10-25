import { NextResponse } from "next/server";
import { getRooms, checkAvailability, buildQuote } from "@/lib/server/rooms";

/**
 * Internal availability search — used by the booking wizard.
 * POST { checkIn, checkOut, guests? } → per-room availability + live quote
 * for the requested stay, so the UI can show one list of bookable chalets.
 */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const checkIn = String(body?.checkIn ?? "").slice(0, 10);
  const checkOut = String(body?.checkOut ?? "").slice(0, 10);
  const guests = Math.max(0, Number(body?.guests ?? 0) || 0);

  if (!/^\d{4}-\d{2}-\d{2}$/.test(checkIn) || !/^\d{4}-\d{2}-\d{2}$/.test(checkOut)) {
    return NextResponse.json(
      { error: "checkIn and checkOut must be ISO dates (yyyy-mm-dd)" },
      { status: 400 }
    );
  }
  const nights = (new Date(checkOut).getTime() - new Date(checkIn).getTime()) / 86_400_000;
  if (!Number.isFinite(nights) || nights < 1 || nights > 30) {
    return NextResponse.json({ error: "Invalid range: 1–30 nights, checkOut after checkIn" }, { status: 400 });
  }

  const rooms = await getRooms();
  const results = await Promise.all(
    rooms.map(async (r) => {
      const [avail, quoted] = await Promise.all([
        checkAvailability(r.id, checkIn, checkOut),
        buildQuote({ roomSlug: r.slug, checkIn, checkOut }),
      ]);
      return {
        slug: r.slug,
        nameEn: r.nameEn,
        nameMs: r.nameMs,
        taglineEn: r.taglineEn,
        taglineMs: r.taglineMs,
        image: r.images[0] ?? null,
        basePrice: r.basePrice,
        currency: r.currency,
        maxGuests: r.maxGuests,
        bedrooms: r.bedrooms,
        rating: r.rating,
        available: avail.available,
        fitsGuests: guests > 0 ? r.maxGuests >= guests : true,
        conflicts: avail.conflicting.length,
        quote:
          "quote" in quoted
            ? {
                nightsCount: quoted.quote.nightsCount,
                subtotal: quoted.quote.subtotal,
                total: quoted.quote.total,
                totalSavings: quoted.quote.totalSavings,
                currency: quoted.quote.currency,
                avgNightly: quoted.quote.avgNightly,
                summary: quoted.quote.summary,
              }
            : null,
      };
    })
  );

  return NextResponse.json({ checkIn, checkOut, guests, nightsCount: nights, rooms: results });
}
