import { NextResponse } from "next/server";
import { db, ser } from "@/lib/db";
import { getSession } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const s = getSession();
  if (!s) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const filter = s.role === "super" ? {} : { schoolId: s.schoolId };
  const exams = await db.findMany("exam", filter, { orderBy: { date: "desc" } });
  return NextResponse.json({ exams: ser(exams) });
}

export async function POST(req) {
  const s = getSession();
  if (!s || !["school_admin", "super"].includes(s.role)) return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  const { title, className, classId, date, subjects } = await req.json();
  if (!title) return NextResponse.json({ error: "Title required" }, { status: 400 });
  const exam = await db.insert("exam", {
    schoolId: s.schoolId, title, className: className || "", classId: classId || null,
    date: date ? new Date(date) : new Date(),
    subjects: subjects && subjects.length ? subjects : ["Mathematics", "Science", "English"],
  });
  return NextResponse.json({ ok: true, exam: ser(exam) }, { status: 201 });
}
