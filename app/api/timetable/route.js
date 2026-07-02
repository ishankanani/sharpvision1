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
  if (!s || !s.schoolId) return NextResponse.json({ periods: [] });
  const { searchParams } = new URL(req.url);
  const filter = { schoolId: s.schoolId };
  const classId = searchParams.get("classId");
  let teacherId = searchParams.get("teacherId");
  const day = searchParams.get("day");
  if (teacherId === "me") teacherId = s.id;
  if (s.role === "teacher" && !classId) teacherId = s.id;
  if (classId) filter.classId = classId;
  if (teacherId) filter.teacherId = teacherId;
  if (day) filter.day = day;
  const rows = await db.findMany("period", filter, { orderBy: { periodNo: "asc" } });
  const m = await nameMaps(s.schoolId);
  const periods = rows.map((r) => ({
    _id: r.id, schoolId: r.schoolId, day: r.day, periodNo: r.periodNo, startTime: r.startTime, endTime: r.endTime,
    classId: rel(r.classId, m.cls), subjectId: rel(r.subjectId, m.sub), teacherId: rel(r.teacherId, m.usr),
  }));
  return NextResponse.json({ periods });
}

export async function POST(req) {
  const s = getSession();
  if (!s || s.role !== "school_admin") return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  const { classId, day, periodNo, startTime, endTime, subjectId, teacherId } = await req.json();
  if (!classId || !day || !periodNo) return NextResponse.json({ error: "class, day, period required" }, { status: 400 });
  const doc = await db.upsert("period", { schoolId: s.schoolId, classId, day, periodNo: Number(periodNo) },
    { startTime: startTime || "", endTime: endTime || "", subjectId: subjectId || null, teacherId: teacherId || null });
  return NextResponse.json({ ok: true, period: { _id: doc.id } });
}

export async function DELETE(req) {
  const s = getSession();
  if (!s || s.role !== "school_admin") return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  const id = new URL(req.url).searchParams.get("id");
  await db.remove("period", { id, schoolId: s.schoolId });
  return NextResponse.json({ ok: true });
}
