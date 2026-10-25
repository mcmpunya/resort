/** Client-side shared types matching API responses */

export interface RoomData {
  id: string;
  slug: string;
  nameEn: string;
  nameMs: string;
  taglineEn: string;
  taglineMs: string;
  descEn: string;
  descMs: string;
  basePrice: number;
  currency: string;
  maxGuests: number;
  bedrooms: number;
  beds: number;
  baths: number;
  sizeSqm: number;
  images: string[];
  panoramaImage: string | null;
  amenitiesEn: string[];
  amenitiesMs: string[];
  featured: boolean;
  active: boolean;
  sortOrder: number;
  rating: { avg: number | null; count: number };
}

export interface ReviewData {
  id: string;
  roomId: string;
  userId?: string | null;
  authorName: string;
  rating: number;
  title: string;
  comment: string;
  createdAt: string;
  room?: { slug: string; nameEn: string; nameMs: string };
}

export interface QuoteSummary {
  name: string;
  kind: string;
  totalAmount: number;
  nightsAffected: number;
}

export interface QuoteData {
  roomId: string;
  nights: { date: string; basePrice: number; price: number; appliedRules: { name: string; kind: string; amount: number; mode: string; value: number }[] }[];
  nightsCount: number;
  subtotal: number;
  total: number;
  totalSavings: number;
  totalSurcharges: number;
  currency: string;
  avgNightly: number;
  summary: QuoteSummary[];
}

/** One room row in a booking-wizard availability search */
export interface AvailabilityRoom {
  slug: string;
  nameEn: string;
  nameMs: string;
  taglineEn: string;
  taglineMs: string;
  image: string | null;
  basePrice: number;
  currency: string;
  maxGuests: number;
  bedrooms: number;
  rating: { avg: number | null; count: number };
  available: boolean;
  fitsGuests: boolean;
  conflicts: number;
  quote: Pick<QuoteData, "nightsCount" | "subtotal" | "total" | "totalSavings" | "currency" | "avgNightly" | "summary"> | null;
}

export interface AvailabilityResponse {
  checkIn: string;
  checkOut: string;
  guests: number;
  nightsCount: number;
  rooms: AvailabilityRoom[];
}
