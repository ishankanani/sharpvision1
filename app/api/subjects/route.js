import { NextResponse } from "next/server";
import { db, ser } from "@/lib/db";
import { getSession } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const s = getSession();
  if (!s || !s.schoolId) return NextResponse.json({ subjects: [] });
  const subjects = await db.findMany("subject", { schoolId: s.schoolId }, { orderBy: { name: "asc" } });
  return NextResponse.json({ subjects: ser(subjects) });
}

export async function POST(req) {
  const s = getSession();
  if (!s || s.role !== "school_admin") return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  const { name, code } = await req.json();
  if (!name) return NextResponse.json({ error: "Name required" }, { status: 400 });
  const subject = await db.insert("subject", { schoolId: s.schoolId, name, code: code || "" });
  return NextResponse.json({ ok: true, subject: ser(subject) }, { status: 201 });
}

export async function DELETE(req) {
  const s = getSession();
  if (!s || s.role !== "school_admin") return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  const id = new URL(req.url).searchParams.get("id");
  await db.remove("subject", { id, schoolId: s.schoolId });
  return NextResponse.json({ ok: true });
}
