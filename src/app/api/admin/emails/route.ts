import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user || (session.user as any).role !== "ADMIN") {
    return NextResponse.json({ error: "Admin only" }, { status: 403 });
  }
  const emails = await db.emailLog.findMany({ orderBy: { createdAt: "desc" }, take: 100 });
  return NextResponse.json({ emails, resendConfigured: Boolean(process.env.RESEND_API_KEY) });
}
