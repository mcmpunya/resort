/**
 * Email service via Resend (resend.com).
 * When RESEND_API_KEY is not configured, emails are SIMULATED:
 * rendered, logged into the EmailLog table and printed to the server
 * console — so the whole flow stays testable without external keys.
 */
import { Resend } from "resend";
import { db } from "@/lib/db";
import { formatMoney } from "@/lib/format";

const FROM = process.env.RESEND_FROM || "Ombak Serene <onboarding@resend.dev>";
const CONCIERGE = process.env.CONCIERGE_EMAIL || "concierge@ombakserene.my";

function getResend(): Resend | null {
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  return new Resend(key);
}

interface BookingEmailData {
  reference: string;
  roomNameEn: string;
  roomNameMs: string;
  guestName: string;
  guestEmail: string;
  checkIn: Date;
  checkOut: Date;
  nights: number;
  guests: number;
  total: number;
  currency: string;
}

function emailHtml(b: BookingEmailData): string {
  const money = formatMoney(b.total, b.currency);
  const fmt = (d: Date) =>
    d.toLocaleDateString("en-MY", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  return `<!doctype html>
<html><body style="margin:0;padding:0;background:#f4f1ea;font-family:Georgia,'Times New Roman',serif;">
  <div style="max-width:560px;margin:0 auto;padding:32px 24px;">
    <div style="background:#0e2231;border-radius:16px 16px 0 0;padding:28px 32px;text-align:center;">
      <div style="color:#e8c47a;font-size:13px;letter-spacing:3px;text-transform:uppercase;">Ombak Serene</div>
      <div style="color:#f4f1ea;font-size:22px;margin-top:6px;">Resort &amp; Chalet · Terengganu</div>
    </div>
    <div style="background:#ffffff;padding:32px;border-radius:0 0 16px 16px;">
      <h1 style="font-size:20px;color:#0e2231;margin:0 0 8px;">Thank you, ${b.guestName}! / Terima kasih!</h1>
      <p style="color:#4a5a64;font-size:14px;line-height:1.6;margin:0 0 20px;">
        Your beachfront stay is confirmed. Penginapan tepi pantai anda telah disahkan.
      </p>
      <table style="width:100%;border-collapse:collapse;font-size:14px;color:#1f2d36;">
        <tr><td style="padding:8px 0;border-bottom:1px solid #e8e4da;color:#7a8877;">Booking Ref / Rujukan</td>
            <td style="padding:8px 0;border-bottom:1px solid #e8e4da;text-align:right;font-weight:bold;">${b.reference}</td></tr>
        <tr><td style="padding:8px 0;border-bottom:1px solid #e8e4da;color:#7a8877;">Stay / Penginapan</td>
            <td style="padding:8px 0;border-bottom:1px solid #e8e4da;text-align:right;">${b.roomNameEn}</td></tr>
        <tr><td style="padding:8px 0;border-bottom:1px solid #e8e4da;color:#7a8877;">Check-in</td>
            <td style="padding:8px 0;border-bottom:1px solid #e8e4da;text-align:right;">${fmt(b.checkIn)} · 2:00 PM</td></tr>
        <tr><td style="padding:8px 0;border-bottom:1px solid #e8e4da;color:#7a8877;">Check-out</td>
            <td style="padding:8px 0;border-bottom:1px solid #e8e4da;text-align:right;">${fmt(b.checkOut)} · 12:00 PM</td></tr>
        <tr><td style="padding:8px 0;border-bottom:1px solid #e8e4da;color:#7a8877;">Guests / Tetamu</td>
            <td style="padding:8px 0;border-bottom:1px solid #e8e4da;text-align:right;">${b.guests} · ${b.nights} nights</td></tr>
        <tr><td style="padding:12px 0;color:#7a8877;">Total / Jumlah</td>
            <td style="padding:12px 0;text-align:right;font-size:18px;font-weight:bold;color:#0e2231;">${money}</td></tr>
      </table>
      <p style="color:#4a5a64;font-size:13px;line-height:1.6;margin:20px 0 0;">
        Our concierge will reach out 48 hours before arrival with airport-transfer details.<br/>
        Konsierge kami akan menghubungi anda 48 jam sebelum ketibaan.
      </p>
    </div>
    <div style="text-align:center;color:#8b929c;font-size:12px;padding:20px;">
      Lot 88, Jalan Pantai Penarik, Setiu, Terengganu · +60 9-622 8899
    </div>
  </div>
</body></html>`;
}

export async function sendBookingConfirmationEmail(b: BookingEmailData): Promise<{ ok: boolean; simulated: boolean; error?: string }> {
  const subject = `Booking ${b.reference} confirmed — Ombak Serene Resort`;
  const html = emailHtml(b);
  const resend = getResend();

  let status = "SENT";
  let error: string | null = null;
  let simulated = false;

  if (!resend) {
    simulated = true;
    status = "SIMULATED";
    console.log(`[email:simulated] → ${b.guestEmail} | ${subject}`);
  } else {
    try {
      const res = await resend.emails.send({
        from: FROM,
        to: [b.guestEmail],
        subject,
        html,
      });
      if (res.error) {
        status = "FAILED";
        error = res.error.message;
      }
    } catch (e: any) {
      status = "FAILED";
      error = e?.message ?? String(e);
    }
  }

  await db.emailLog.create({
    data: {
      to: b.guestEmail,
      subject,
      type: "BOOKING_CONFIRMATION",
      status,
      provider: simulated ? "simulated" : "resend",
      error,
    },
  });

  // Internal notification to concierge (only via Resend, never simulated spam)
  if (resend && status === "SENT") {
    try {
      await resend.emails.send({
        from: FROM,
        to: [CONCIERGE],
        subject: `[New booking] ${b.reference} — ${b.roomNameEn} (${b.checkIn.toISOString().slice(0, 10)})`,
        html: `<p>${b.guestName} &lt;${b.guestEmail}&gt; booked ${b.roomNameEn}, ${b.nights} nights, ${b.guests} guests, total ${formatMoney(b.total, b.currency)}.</p>`,
      });
    } catch {
      /* non-fatal */
    }
  }

  return { ok: status !== "FAILED", simulated, error: error ?? undefined };
}
