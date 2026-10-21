import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { generateApiKey } from "@/lib/api-keys";
import { peekUsage } from "@/lib/rate-limit";
import { NextRequest, NextResponse } from "next/server";

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session?.user || (session.user as any).role !== "ADMIN") return null;
  return session;
}

export async function GET() {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Admin only" }, { status: 403 });
  const keys = await db.apiKey.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json({
    keys: keys.map((k) => ({ ...k, usage: peekUsage(k.id) })),
  });
}

export async function POST(req: NextRequest) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Admin only" }, { status: 403 });
  try {
    const b = await req.json();
    const name = String(b.name ?? "").trim().slice(0, 60);
    if (!name) return NextResponse.json({ error: "Key name required" }, { status: 400 });
    const rateLimit = Math.max(1, Math.min(10_000, Number(b.rateLimit) || 60));
    const { key, hash, prefix } = generateApiKey();
    const record = await db.apiKey.create({
      data: { name, keyHash: hash, prefix, rateLimit, active: true },
    });
    return NextResponse.json({ key, record });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? "Create failed" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Admin only" }, { status: 403 });
  try {
    const b = await req.json();
    if (!b.id) return NextResponse.json({ error: "id required" }, { status: 400 });
    const data: any = {};
    if (b.rateLimit != null) data.rateLimit = Math.max(1, Math.min(10_000, Number(b.rateLimit) || 60));
    if (b.active != null) data.active = Boolean(b.active);
    if (b.name != null) data.name = String(b.name).slice(0, 60);
    const record = await db.apiKey.update({ where: { id: b.id }, data });
    return NextResponse.json({ record });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? "Update failed" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Admin only" }, { status: 403 });
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  await db.apiKey.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
