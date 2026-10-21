import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  buildQuote,
  checkAvailability,
  generateBookingReference,
} from "@/lib/server/rooms";
import { sendBookingConfirmationEmail } from "@/lib/email";
import { NextRequest, NextResponse } from "next/server";

/** GET: current user's bookings (requires session) */
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = (session.user as any).id as string;
  const bookings = await db.booking.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: { room: { select: { nameEn: true, nameMs: true, slug: true } } },
  });
  return NextResponse.json({ bookings });
}

/** POST: create a booking (guest checkout allowed; session attaches user) */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      roomSlug,
      checkIn,
      checkOut,
      guests = 2,
      guestName,
      guestEmail,
      guestPhone,
      notes,
    } = body ?? {};

    if (!roomSlug || !checkIn || !checkOut) {
      return NextResponse.json({ error: "roomSlug, checkIn and checkOut are required" }, { status: 400 });
    }
    const nightsCheck = (new Date(checkOut).getTime() - new Date(checkIn).getTime()) / 86_400_000;
    if (!Number.isFinite(nightsCheck) || nightsCheck < 1 || nightsCheck > 30) {
      return NextResponse.json({ error: "Invalid date range (1–30 nights)" }, { status: 400 });
    }
    if (!guestName?.trim() || !guestEmail?.trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(guestEmail)) {
      return NextResponse.json({ error: "Valid guestName and guestEmail are required" }, { status: 400 });
    }

    const room = await db.room.findUnique({ where: { slug: roomSlug } });
    if (!room) return NextResponse.json({ error: "Room not found" }, { status: 404 });
    if (guests > room.maxGuests) {
      return NextResponse.json({ error: `This stay hosts a maximum of ${room.maxGuests} guests` }, { status: 400 });
    }

    const availability = await checkAvailability(room.id, checkIn.slice(0, 10), checkOut.slice(0, 10));
    if (!availability.available) {
      return NextResponse.json(
        { error: "Those dates are no longer available", conflicting: availability.conflicting },
        { status: 409 }
      );
    }

    const quoteResult = await buildQuote({ roomSlug, checkIn, checkOut, guests });
    if ("error" in quoteResult) {
      return NextResponse.json({ error: quoteResult.error }, { status: quoteResult.status });
    }
    const { quote } = quoteResult;

    const session = await getServerSession(authOptions);
    const userId = session ? ((session.user as any).id as string) : null;

    const booking = await db.booking.create({
      data: {
        reference: generateBookingReference(),
        roomId: room.id,
        userId,
        checkIn: new Date(`${checkIn.slice(0, 10)}T00:00:00.000Z`),
        checkOut: new Date(`${checkOut.slice(0, 10)}T00:00:00.000Z`),
        nights: quote.nightsCount,
        guests: Math.max(1, Math.min(guests, room.maxGuests)),
        nightly: JSON.stringify(quote.nights.map((n) => ({ date: n.date, price: n.price }))),
        adjustments: JSON.stringify(quote.summary),
        subtotal: quote.subtotal,
        total: quote.total,
        currency: quote.currency,
        status: "CONFIRMED",
        guestName: guestName.trim(),
        guestEmail: guestEmail.trim().toLowerCase(),
        guestPhone: guestPhone?.trim() || null,
        notes: notes?.trim() || null,
        source: "WEB",
      },
    });

    // Fire email (simulated when no RESEND_API_KEY)
    const email = await sendBookingConfirmationEmail({
      reference: booking.reference,
      roomNameEn: room.nameEn,
      roomNameMs: room.nameMs,
      guestName: booking.guestName,
      guestEmail: booking.guestEmail,
      checkIn: booking.checkIn,
      checkOut: booking.checkOut,
      nights: booking.nights,
      guests: booking.guests,
      total: booking.total,
      currency: booking.currency,
    });

    return NextResponse.json({
      booking,
      quote,
      email: { ok: email.ok, simulated: email.simulated },
    });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? "Booking failed" }, { status: 500 });
  }
}
