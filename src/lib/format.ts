/**
 * Shared formatting helpers (safe on both server and client).
 */

/** Format currency: RM 1,234.50 */
export function formatMoney(amount: number, currency = "MYR"): string {
  const symbol = currency === "MYR" ? "RM" : currency;
  return `${symbol} ${amount.toLocaleString("en-MY", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/** Human date: 21 Oct 2026 */
export function formatDate(
  iso: string | Date,
  lang: "en" | "ms" = "en"
): string {
  const d = typeof iso === "string" ? new Date(iso) : iso;
  return d.toLocaleDateString(lang === "ms" ? "ms-MY" : "en-MY", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** ISO date (yyyy-mm-dd) for a Date */
export function toISODate(d: Date): string {
  return d.toISOString().slice(0, 10);
}
