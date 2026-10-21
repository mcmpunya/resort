import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session?.user || (session.user as any).role !== "ADMIN") return null;
  return session;
}

/** GET all rules */
export async function GET() {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Admin only" }, { status: 403 });
  const rules = await db.pricingRule.findMany({ orderBy: { priority: "asc" } });
  return NextResponse.json({ rules });
}

/** POST create rule */
export async function POST(req: NextRequest) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Admin only" }, { status: 403 });
  try {
    const b = await req.json();
    const rule = await db.pricingRule.create({
      data: {
        name: String(b.name ?? "Untitled rule").slice(0, 80),
        description: String(b.description ?? "").slice(0, 300),
        kind: b.kind === "SURCHARGE" ? "SURCHARGE" : "DISCOUNT",
        mode: b.mode === "FIXED" ? "FIXED" : "PERCENT",
        value: Number(b.value) || 0,
        priority: Number.isInteger(b.priority) ? b.priority : 100,
        startDate: b.startDate ? new Date(`${String(b.startDate).slice(0, 10)}T00:00:00.000Z`) : null,
        endDate: b.endDate ? new Date(`${String(b.endDate).slice(0, 10)}T00:00:00.000Z`) : null,
        daysOfWeek: JSON.stringify(
          Array.isArray(b.daysOfWeek) ? b.daysOfWeek.map(Number).filter((n: number) => n >= 0 && n <= 6) : []
        ),
        minNights: b.minNights != null && b.minNights !== "" ? Number(b.minNights) : null,
        maxNights: b.maxNights != null && b.maxNights !== "" ? Number(b.maxNights) : null,
        minDaysAhead: b.minDaysAhead != null && b.minDaysAhead !== "" ? Number(b.minDaysAhead) : null,
        applyOnHoliday: Boolean(b.applyOnHoliday),
        active: Boolean(b.active),
      },
    });
    return NextResponse.json({ rule });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? "Create failed" }, { status: 500 });
  }
}

/** PATCH update rule */
export async function PATCH(req: NextRequest) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Admin only" }, { status: 403 });
  try {
    const b = await req.json();
    if (!b.id) return NextResponse.json({ error: "id required" }, { status: 400 });
    const data: any = {};
    if (b.name != null) data.name = String(b.name).slice(0, 80);
    if (b.description != null) data.description = String(b.description).slice(0, 300);
    if (b.kind) data.kind = b.kind === "SURCHARGE" ? "SURCHARGE" : "DISCOUNT";
    if (b.mode) data.mode = b.mode === "FIXED" ? "FIXED" : "PERCENT";
    if (b.value != null) data.value = Number(b.value) || 0;
    if (b.priority != null) data.priority = Number(b.priority) || 0;
    if ("startDate" in b) data.startDate = b.startDate ? new Date(`${String(b.startDate).slice(0, 10)}T00:00:00.000Z`) : null;
    if ("endDate" in b) data.endDate = b.endDate ? new Date(`${String(b.endDate).slice(0, 10)}T00:00:00.000Z`) : null;
    if (b.daysOfWeek != null)
      data.daysOfWeek = JSON.stringify(
        Array.isArray(b.daysOfWeek) ? b.daysOfWeek.map(Number).filter((n: number) => n >= 0 && n <= 6) : []
      );
    if ("minNights" in b) data.minNights = b.minNights === null || b.minNights === "" ? null : Number(b.minNights);
    if ("maxNights" in b) data.maxNights = b.maxNights === null || b.maxNights === "" ? null : Number(b.maxNights);
    if ("minDaysAhead" in b) data.minDaysAhead = b.minDaysAhead === null || b.minDaysAhead === "" ? null : Number(b.minDaysAhead);
    if (b.applyOnHoliday != null) data.applyOnHoliday = Boolean(b.applyOnHoliday);
    if (b.active != null) data.active = Boolean(b.active);
    const rule = await db.pricingRule.update({ where: { id: b.id }, data });
    return NextResponse.json({ rule });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? "Update failed" }, { status: 500 });
  }
}

/** DELETE rule */
export async function DELETE(req: NextRequest) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Admin only" }, { status: 403 });
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  await db.pricingRule.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
