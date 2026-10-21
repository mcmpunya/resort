/**
 * Server-side resort service shared by web routes and the public /api/v1.
 */
import { db } from "@/lib/db";
import {
  computeQuote,
  eachNight,
  parseISODate,
  toISODate,
  rangesOverlap,
  type Quote,
} from "@/lib/pricing";

function parseJsonArray<T>(raw: string, fallback: T[] = []): T[] {
  try {
    const v = JSON.parse(raw);
    return Array.isArray(v) ? v : fallback;
  } catch {
    return fallback;
  }
}

export interface RoomStats {
  avgRating: number | null;
  reviewCount: number;
}

export async function getRooms() {
  const rooms = await db.room.findMany({
    where: { active: true },
    orderBy: { sortOrder: "asc" },
    include: {
      reviews: { where: { approved: true }, select: { rating: true } },
    },
  });
  return rooms.map((r) => {
    const { reviews, ...room } = r;
    const count = reviews.length;
    const avg = count ? Math.round((reviews.reduce((s, x) => s + x.rating, 0) / count) * 10) / 10 : null;
    return {
      ...room,
      images: parseJsonArray<string>(room.images),
      amenitiesEn: parseJsonArray<string>(room.amenitiesEn),
      amenitiesMs: parseJsonArray<string>(room.amenitiesMs),
      rating: { avg, count },
    };
  });
}

export async function getRoomBySlug(slug: string) {
  const rooms = await getRooms();
  return rooms.find((r) => r.slug === slug) ?? null;
}

export async function getHolidays() {
  const rows = await db.holiday.findMany({ orderBy: { date: "asc" } });
  return rows.map((h) => ({
    date: toISODate(h.date),
    nameEn: h.nameEn,
    nameMs: h.nameMs,
  }));
}

export async function getPricingRules() {
  const rows = await db.pricingRule.findMany({
    where: { active: true },
    orderBy: { priority: "asc" },
  });
  return rows.map((r) => ({
    ...r,
    daysOfWeek: parseJsonArray<number>(r.daysOfWeek),
  }));
}

export interface QuoteRequest {
  roomSlug?: string;
  roomId?: string;
  checkIn: string;
  checkOut: string;
  guests?: number;
}

export async function buildQuote(req: QuoteRequest): Promise<{ quote: Quote; roomName: { en: string; ms: string } } | { error: string; status: number }> {
  const room = req.roomSlug
    ? await db.room.findUnique({ where: { slug: req.roomSlug } })
    : req.roomId
      ? await db.room.findUnique({ where: { id: req.roomId } })
      : null;
  if (!room) return { error: "Room not found", status: 404 };

  const checkIn = req.checkIn?.slice(0, 10);
  const checkOut = req.checkOut?.slice(0, 10);
  if (!checkIn || !checkOut || !/^\d{4}-\d{2}-\d{2}$/.test(checkIn) || !/^\d{4}-\d{2}-\d{2}$/.test(checkOut)) {
    return { error: "checkIn and checkOut must be ISO dates (yyyy-mm-dd)", status: 400 };
  }
  const nights = eachNight(checkIn, checkOut);
  if (nights.length <= 0) return { error: "checkOut must be after checkIn", status: 400 };
  if (nights.length > 30) return { error: "Maximum stay is 30 nights", status: 400 };

  const [rules, holidays, overrides] = await Promise.all([
    getPricingRules(),
    getHolidays(),
    db.pricingOverride.findMany({
      where: { roomId: room.id, date: { gte: parseISODate(checkIn), lt: parseISODate(checkOut) } },
    }),
  ]);

  const quote = computeQuote({
    roomId: room.id,
    currency: room.currency,
    checkIn,
    checkOut,
    basePrice: room.basePrice,
    overrides: overrides.map((o) => ({ date: o.date, price: o.price })),
    rules,
    holidays,
  });

  return { quote, roomName: { en: room.nameEn, ms: room.nameMs } };
}

export async function checkAvailability(
  roomId: string,
  checkIn: string,
  checkOut: string
): Promise<{ available: boolean; conflicting: string[] }> {
  const start = parseISODate(checkIn);
  const end = parseISODate(checkOut);
  const bookings = await db.booking.findMany({
    where: {
      roomId,
      status: { not: "CANCELLED" },
      checkIn: { lt: end },
      checkOut: { gt: start },
    },
    select: { reference: true, checkIn: true, checkOut: true },
  });
  const conflicting = bookings
    .filter((b) => rangesOverlap(start, end, b.checkIn, b.checkOut))
    .map((b) => b.reference);
  return { available: conflicting.length === 0, conflicting };
}

export function generateBookingReference(): string {
  const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
  const stamp = Date.now().toString(36).slice(-4).toUpperCase();
  return `RSR-${stamp}${rand}`;
}

export { parseJsonArray };
