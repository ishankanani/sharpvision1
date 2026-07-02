import { NextResponse } from "next/server";
import { db, ser } from "@/lib/db";
import { getSession, hashPassword } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function scopeFor(session, bodySchoolId) {
  if (session.role === "super") return bodySchoolId || null;
  return session.schoolId;
}
const slug = (s) => (s || "").toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 12);
const genPass = () => "sv" + Math.floor(100000 + Math.random() * 900000);

export async function GET(req) {
  const session = getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(req.url);
  const schoolId = scopeFor(session, searchParams.get("schoolId"));
  const classId = searchParams.get("classId");
  const filter = {};
  if (schoolId) filter.schoolId = schoolId;
  if (classId) filter.classId = classId;
  const students = await db.findMany("student", filter, { orderBy: { createdAt: "desc" } });
  return NextResponse.json({ students: ser(students) });
}

export async function POST(req) {
  const session = getSession();
  if (!session || !["super", "school_admin"].includes(session.role))
    return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  const body = await req.json();
  const schoolId = scopeFor(session, body.schoolId);
  if (!schoolId) return NextResponse.json({ error: "schoolId required" }, { status: 400 });
  if (!body.name) return NextResponse.json({ error: "Student name required" }, { status: 400 });

  const student = await db.insert("student", {
    schoolId, name: body.name, className: body.className || "", classId: body.classId || null,
    roll: body.roll || "", guardian: body.guardian || "",
    attendancePct: body.attendancePct ?? 100, average: body.average ?? 0,
  });

  let email = `${slug(body.name)}${body.roll || Math.random().toString(36).slice(2, 5)}@student.sharpvisions.in`;
  if (await db.findOne("user", { email })) email = `${slug(body.name)}${Math.random().toString(36).slice(2, 6)}@student.sharpvisions.in`;
  const password = genPass();
  await db.insert("user", { name: body.name, email, password: hashPassword(password), role: "student", schoolId, linkedStudentId: student.id });

  return NextResponse.json({ ok: true, student: ser(student), credentials: { email, password } }, { status: 201 });
}
