import { getRooms } from "@/lib/server/rooms";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const rooms = await getRooms();
    return NextResponse.json({ rooms });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? "Failed to load rooms" }, { status: 500 });
  }
}
