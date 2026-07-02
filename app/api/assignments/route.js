import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function nameMaps(schoolId) {
  const [classes, subjects, users] = await Promise.all([
    db.findMany("schoolclass", { schoolId }),
    db.findMany("subject", { schoolId }),
    db.findMany("user", { schoolId }),
  ]);
  return {
    cls: Object.fromEntries(classes.map((c) => [c.id, c.name])),
    sub: Object.fromEntries(subjects.map((c) => [c.id, c.name])),
    usr: Object.fromEntries(users.map((c) => [c.id, c.name])),
  };
}
const rel = (id, map) => (id ? { _id: id, name: map[id] } : null);

export async function GET(req) {
  const s = getSession();
  if (!s || !s.schoolId) return NextResponse.json({ assignments: [] });
  const { searchParams } = new URL(req.url);
  const filter = { schoolId: s.schoolId };
  const classId = searchParams.get("classId");
  let teacherId = searchParams.get("teacherId");
  if (teacherId === "me" || s.role === "teacher") teacherId = s.id;
  if (classId) filter.classId = classId;
  if (teacherId) filter.teacherId = teacherId;
  const rows = await db.findMany("teachingassignment", filter);
  const m = await nameMaps(s.schoolId);
  const assignments = rows.map((r) => ({
    _id: r.id, schoolId: r.schoolId, createdAt: r.createdAt,
    classId: rel(r.classId, m.cls), subjectId: rel(r.subjectId, m.sub), teacherId: rel(r.teacherId, m.usr),
  }));
  return NextResponse.json({ assignments });
}

export async function POST(req) {
  const s = getSession();
  if (!s || s.role !== "school_admin") return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  const { classId, subjectId, teacherId } = await req.json();
  if (!classId || !subjectId || !teacherId) return NextResponse.json({ error: "class, subject, teacher required" }, { status: 400 });
  try {
    const a = await db.insert("teachingassignment", { schoolId: s.schoolId, classId, subjectId, teacherId });
    return NextResponse.json({ ok: true, assignment: { _id: a.id } }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "That subject already has a teacher in this class" }, { status: 409 });
  }
}

export async function DELETE(req) {
  const s = getSession();
  if (!s || s.role !== "school_admin") return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  const id = new URL(req.url).searchParams.get("id");
  await db.remove("teachingassignment", { id, schoolId: s.schoolId });
  return NextResponse.json({ ok: true });
}
