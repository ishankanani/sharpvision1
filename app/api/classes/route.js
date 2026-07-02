import { NextResponse } from "next/server";
import { db, ser, sql } from "@/lib/db";
import { getSession } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const s = getSession();
  if (!s || !s.schoolId) return NextResponse.json({ classes: [] });
  const classes = await db.findMany("schoolclass", { schoolId: s.schoolId }, { orderBy: { name: "asc" } });
  const q = sql();
  const counts = await q`select "classId", count(*)::int as n from student where "schoolId" = ${s.schoolId} group by "classId"`;
  const cmap = Object.fromEntries(counts.map((c) => [String(c.classId), c.n]));
  return NextResponse.json({ classes: ser(classes).map((c) => ({ ...c, students: cmap[String(c._id)] || 0 })) });
}

export async function POST(req) {
  const s = getSession();
  if (!s || s.role !== "school_admin") return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  const { grade, section, classTeacherId } = await req.json();
  if (!grade) return NextResponse.json({ error: "Grade required" }, { status: 400 });
  const name = section ? `${grade}-${section}` : String(grade);
  const cls = await db.insert("schoolclass", { schoolId: s.schoolId, name, grade: String(grade), section: section || "", classTeacherId: classTeacherId || null });
  return NextResponse.json({ ok: true, class: ser(cls) }, { status: 201 });
}

export async function PATCH(req) {
  const s = getSession();
  if (!s || s.role !== "school_admin") return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  const { classId, classTeacherId } = await req.json();
  await db.updateMany("schoolclass", { id: classId, schoolId: s.schoolId }, { classTeacherId: classTeacherId || null });
  return NextResponse.json({ ok: true });
}

export async function DELETE(req) {
  const s = getSession();
  if (!s || s.role !== "school_admin") return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  const id = new URL(req.url).searchParams.get("id");
  await db.remove("schoolclass", { id, schoolId: s.schoolId });
  return NextResponse.json({ ok: true });
}
