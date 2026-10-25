/**
 * Ombak Serene — Configurable Pricing Engine
 *
 * Pure functions that compute a nightly quote for a room given:
 *  - room base price (or date-specific overrides)
 *  - active pricing rules (discounts & surcharges)
 *  - conditions: date ranges, days of week, Malaysian public holidays,
 *    minimum/maximum nights, advance-booking window
 *
 * Rules are sorted by priority (lower = applied first) and stack
 * cumulatively per night. Percentages apply to the running price of
 * that night; fixed rules add/subtract a flat amount.
 */

export interface PricingRuleData {
  id: string;
  name: string;
  description?: string;
  kind: "DISCOUNT" | "SURCHARGE" | string;
  mode: "PERCENT" | "FIXED" | string;
  value: number;
  priority: number;
  startDate?: string | Date | null;
  endDate?: string | Date | null;
  daysOfWeek?: number[] | string; // JSON string or array, 0 = Sunday
  minNights?: number | null;
  maxNights?: number | null;
  minDaysAhead?: number | null;
  applyOnHoliday?: boolean;
  active?: boolean;
}

export interface AppliedRule {
  ruleId: string;
  name: string;
  kind: string;
  mode: string;
  value: number;
  amount: number; // signed: + surcharge, - discount
}

export interface QuoteNight {
  date: string; // ISO yyyy-mm-dd
  basePrice: number;
  price: number; // after rules
  appliedRules: AppliedRule[];
}

export interface Quote {
  roomId: string;
  nights: QuoteNight[];
  nightsCount: number;
  subtotal: number; // sum of base prices
  total: number; // sum of final prices
  totalSavings: number; // sum of discounts (positive number)
  totalSurcharges: number; // sum of surcharges
  currency: string;
  avgNightly: number;
  summary: {
    name: string;
    kind: string;
    totalAmount: number;
    nightsAffected: number;
  }[];
}

export const MS_PER_DAY = 86_400_000;

export function toISODate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function parseISODate(s: string): Date {
  // Parse as UTC midnight for stable arithmetic
  return new Date(`${s.slice(0, 10)}T00:00:00.000Z`);
}

export function eachNight(checkIn: string, checkOut: string): string[] {
  const nights: string[] = [];
  const start = parseISODate(checkIn);
  const end = parseISODate(checkOut);
  for (let t = start.getTime(); t < end.getTime(); t += MS_PER_DAY) {
    nights.push(toISODate(new Date(t)));
  }
  return nights;
}

function parseDaysOfWeek(raw: number[] | string | undefined | null): number[] {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export interface RuleContext {
  nightDate: string; // ISO
  totalNights: number;
  daysAhead: number; // between today and checkIn
  holidayDates: Set<string>; // ISO dates that are public holidays
  holidayNames: Map<string, { en: string; ms: string }>;
}

export function ruleMatches(rule: PricingRuleData, ctx: RuleContext): boolean {
  if (rule.active === false) return false;

  const night = parseISODate(ctx.nightDate);
  const nightTs = night.getTime();

  if (rule.startDate) {
    const s = parseISODate(
      typeof rule.startDate === "string" ? rule.startDate : toISODate(rule.startDate)
    ).getTime();
    if (nightTs < s) return false;
  }
  if (rule.endDate) {
    const e = parseISODate(
      typeof rule.endDate === "string" ? rule.endDate : toISODate(rule.endDate)
    ).getTime();
    if (nightTs > e) return false;
  }

  const dow = parseDaysOfWeek(rule.daysOfWeek);
  if (dow.length > 0 && !dow.includes(night.getUTCDay())) return false;

  if (rule.applyOnHoliday && !ctx.holidayDates.has(ctx.nightDate)) return false;

  if (rule.minNights != null && ctx.totalNights < rule.minNights) return false;
  if (rule.maxNights != null && ctx.totalNights > rule.maxNights) return false;
  if (rule.minDaysAhead != null && ctx.daysAhead < rule.minDaysAhead) return false;

  return true;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export function computeQuote(opts: {
  roomId: string;
  currency?: string;
  checkIn: string;
  checkOut: string;
  basePrice: number;
  overrides?: { date: string | Date; price: number }[];
  rules: PricingRuleData[];
  holidays?: { date: string; nameEn: string; nameMs: string }[];
  today?: Date;
}): Quote {
  const { roomId, checkIn, checkOut, basePrice, currency = "MYR" } = opts;
  const nights = eachNight(checkIn, checkOut);
  const totalNights = nights.length;

  const today = opts.today ?? new Date();
  const daysAhead = Math.max(
    0,
    Math.floor((parseISODate(checkIn).getTime() - today.getTime()) / MS_PER_DAY)
  );

  const holidayDates = new Set<string>();
  const holidayNames = new Map<string, { en: string; ms: string }>();
  for (const h of opts.holidays ?? []) {
    const iso = toISODate(typeof h.date === "string" ? parseISODate(h.date) : h.date);
    holidayDates.add(iso);
    holidayNames.set(iso, { en: h.nameEn, ms: h.nameMs });
  }

  const overrideMap = new Map<string, number>();
  for (const o of opts.overrides ?? []) {
    const iso = toISODate(typeof o.date === "string" ? parseISODate(o.date) : o.date);
    overrideMap.set(iso, o.price);
  }

  const activeRules = (opts.rules ?? [])
    .filter((r) => r.active !== false)
    .sort((a, b) => (a.priority ?? 100) - (b.priority ?? 100));

  const quoteNights: QuoteNight[] = nights.map((date) => {
    const basePriceNight = overrideMap.get(date) ?? basePrice;
    let price = basePriceNight;
    const appliedRules: AppliedRule[] = [];

    for (const rule of activeRules) {
      const ctx: RuleContext = {
        nightDate: date,
        totalNights,
        daysAhead,
        holidayDates,
        holidayNames,
      };
      if (!ruleMatches(rule, ctx)) continue;

      const sign = rule.kind === "SURCHARGE" ? 1 : -1;
      const amount =
        rule.mode === "PERCENT"
          ? round2((price * rule.value) / 100) * sign
          : round2(rule.value) * sign;

      price = round2(price + amount);
      appliedRules.push({
        ruleId: rule.id,
        name: rule.name,
        kind: rule.kind,
        mode: rule.mode,
        value: rule.value,
        amount,
      });
    }

    return { date, basePrice: basePriceNight, price, appliedRules };
  });

  const subtotal = round2(quoteNights.reduce((s, n) => s + n.basePrice, 0));
  const total = round2(quoteNights.reduce((s, n) => s + n.price, 0));

  // Aggregate summary across nights per rule
  const summaryMap = new Map<string, { name: string; kind: string; totalAmount: number; nightsAffected: number }>();
  for (const n of quoteNights) {
    for (const ar of n.appliedRules) {
      const entry = summaryMap.get(ar.ruleId) ?? {
        name: ar.name,
        kind: ar.kind,
        totalAmount: 0,
        nightsAffected: 0,
      };
      entry.totalAmount = round2(entry.totalAmount + ar.amount);
      entry.nightsAffected += 1;
      summaryMap.set(ar.ruleId, entry);
    }
  }

  return {
    roomId,
    nights: quoteNights,
    nightsCount: totalNights,
    subtotal,
    total,
    totalSavings: round2(
      quoteNights.reduce(
        (s, n) => s + n.appliedRules.filter((r) => r.kind === "DISCOUNT").reduce((x, r) => x - r.amount, 0),
        0
      )
    ),
    totalSurcharges: round2(
      quoteNights.reduce(
        (s, n) => s + n.appliedRules.filter((r) => r.kind === "SURCHARGE").reduce((x, r) => x + r.amount, 0),
        0
      )
    ),
    currency,
    avgNightly: totalNights ? round2(total / totalNights) : 0,
    summary: [...summaryMap.values()],
  };
}

/** Check overlap between two date ranges (checkIn inclusive, checkOut exclusive). */
export function rangesOverlap(aStart: Date, aEnd: Date, bStart: Date, bEnd: Date): boolean {
  return aStart < bEnd && bStart < aEnd;
}
