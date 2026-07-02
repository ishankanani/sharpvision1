import { NextResponse } from "next/server";
import { db, ser } from "@/lib/db";
import { getSession } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req) {
  const s = getSession();
  if (!s) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const type = new URL(req.url).searchParams.get("type");
  if (!type) return NextResponse.json({ error: "type required" }, { status: 400 });
  const items = await db.findMany("resource", { schoolId: s.schoolId, type }, { orderBy: { createdAt: "desc" } });
  return NextResponse.json({ items: ser(items) });
}

export async function POST(req) {
  const s = getSession();
  if (!s || !s.schoolId) return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  const { type, fields } = await req.json();
  if (!type) return NextResponse.json({ error: "type required" }, { status: 400 });
  const item = await db.insert("resource", { schoolId: s.schoolId, type, fields: fields || {}, createdBy: s.name });
  return NextResponse.json({ ok: true, item: ser(item) }, { status: 201 });
}

export async function DELETE(req) {
  const s = getSession();
  if (!s || !s.schoolId) return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  const id = new URL(req.url).searchParams.get("id");
  await db.remove("resource", { id, schoolId: s.schoolId });
  return NextResponse.json({ ok: true });
}
