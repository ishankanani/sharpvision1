import { NextResponse } from "next/server";
import { db, ser, sql } from "@/lib/db";
import { getSession } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const session = getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const s = sql();
  const rows = session.role === "super"
    ? await s`select * from announcement order by "createdAt" desc limit 50`
    : await s`select * from announcement where ("schoolId" is null or "schoolId" = ${session.schoolId}) order by "createdAt" desc limit 50`;
  return NextResponse.json({ announcements: ser(rows) });
}

export async function POST(req) {
  const session = getSession();
  if (!session || !["super", "school_admin", "teacher"].includes(session.role))
    return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  const { title, body, emoji } = await req.json();
  if (!title) return NextResponse.json({ error: "Title required" }, { status: 400 });
  const item = await db.insert("announcement", {
    schoolId: session.role === "super" ? null : session.schoolId,
    title, body: body || "", emoji: emoji || "", author: session.name,
  });
  return NextResponse.json({ ok: true, announcement: ser(item) }, { status: 201 });
}
