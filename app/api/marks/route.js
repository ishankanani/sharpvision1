import { NextResponse } from "next/server";
import { db, ser } from "@/lib/db";
import { getSession } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req) {
  const s = getSession();
  if (!s) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(req.url);
  const filter = { schoolId: s.schoolId };
  const examId = searchParams.get("examId");
  const studentId = searchParams.get("studentId");
  if (examId) filter.examId = examId;
  if (studentId) filter.studentId = studentId;
  const marks = await db.findMany("mark", filter);
  return NextResponse.json({ marks: ser(marks) });
}

export async function POST(req) {
  const s = getSession();
  if (!s || !["teacher", "school_admin", "super"].includes(s.role))
    return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  const { examId, studentId, scores } = await req.json();

  let incoming = scores || [];
  if (s.role === "teacher") {
    const exam = await db.findById("exam", examId);
    const mine = await db.findMany("teachingassignment", { schoolId: s.schoolId, teacherId: s.id, classId: exam?.classId });
    const subjects = await db.findMany("subject", { schoolId: s.schoolId });
    const subMap = Object.fromEntries(subjects.map((x) => [x.id, x.name]));
    const ok = new Set(mine.map((m) => subMap[m.subjectId]));
    incoming = incoming.filter((sc) => ok.has(sc.subject));
  }

  const existing = await db.findOne("mark", { examId, studentId });
  const merged = {};
  (existing?.scores || []).forEach((x) => { merged[x.subject] = x.marks; });
  incoming.forEach((x) => { merged[x.subject] = Number(x.marks) || 0; });
  const scoreArr = Object.entries(merged).map(([subject, marks]) => ({ subject, marks }));

  const doc = await db.upsert("mark", { examId, studentId }, { schoolId: s.schoolId, scores: scoreArr });
  return NextResponse.json({ ok: true, mark: ser(doc) });
}
