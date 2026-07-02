import { NextResponse } from "next/server";
import { db, ser } from "@/lib/db";
import { getSession } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function teacherTeachesClass(session, classId) {
  if (["super", "school_admin"].includes(session.role)) return true;
  const a = await db.findOne("teachingassignment", { schoolId: session.schoolId, teacherId: session.id, classId });
  return !!a;
}

export async function GET(req) {
  const session = getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(req.url);

  if (["student", "parent"].includes(session.role)) {
    const sid = session.linkedStudentId;
    if (!sid) return NextResponse.json({ records: [], summary: { total: 0, present: 0, pct: 100 } });
    const records = await db.findMany("attendance", { studentId: sid }, { orderBy: { date: "desc" }, limit: 60 });
    const total = records.length;
    const present = records.filter((r) => r.present).length;
    const pct = total ? Math.round((present / total) * 100) : 100;
    return NextResponse.json({ records: ser(records), summary: { total, present, absent: total - present, pct } });
  }

  const classId = searchParams.get("classId");
  const dateKey = searchParams.get("date");
  if (!classId) return NextResponse.json({ error: "classId required" }, { status: 400 });
  if (!(await teacherTeachesClass(session, classId)))
    return NextResponse.json({ error: "You don't teach this class" }, { status: 403 });

  const students = await db.findMany("student", { schoolId: session.schoolId, classId }, { orderBy: { roll: "asc" } });
  const existing = dateKey ? await db.findMany("attendance", { classId, dateKey }) : [];
  const marks = Object.fromEntries(existing.map((e) => [String(e.studentId), e.present]));
  return NextResponse.json({ students: ser(students), marks });
}

export async function POST(req) {
  const session = getSession();
  if (!session || !["super", "school_admin", "teacher"].includes(session.role))
    return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  const { classId, subjectId, date, records } = await req.json();
  if (!classId || !Array.isArray(records)) return NextResponse.json({ error: "classId and records[] required" }, { status: 400 });
  if (!(await teacherTeachesClass(session, classId)))
    return NextResponse.json({ error: "You don't teach this class" }, { status: 403 });

  const dateKey = date || new Date().toISOString().slice(0, 10);
  await db.remove("attendance", { classId, dateKey });
  for (const r of records) {
    await db.insert("attendance", {
      schoolId: session.schoolId, classId, subjectId: subjectId || null, studentId: r.studentId,
      present: !!r.present, date: new Date(dateKey), dateKey, markedBy: session.name,
    });
  }
  for (const r of records) {
    const all = await db.findMany("attendance", { studentId: r.studentId });
    const pct = all.length ? Math.round((all.filter((a) => a.present).length / all.length) * 100) : 100;
    await db.updateById("student", r.studentId, { attendancePct: pct });
  }
  return NextResponse.json({ ok: true, saved: records.length });
}
