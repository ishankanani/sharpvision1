import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession, hashPassword } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const genPass = () => "sv" + Math.floor(100000 + Math.random() * 900000);

async function guard(session, studentId) {
  const student = await db.findById("student", studentId);
  if (!student) return null;
  if (session.role === "school_admin" && String(student.schoolId) !== String(session.schoolId)) return null;
  if (["teacher", "student", "parent"].includes(session.role)) return null;
  return student;
}

export async function GET(req) {
  const session = getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const studentId = new URL(req.url).searchParams.get("studentId");
  const student = await guard(session, studentId);
  if (!student) return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  const user = await db.findOne("user", { linkedStudentId: student.id, role: "student" });
  return NextResponse.json({ email: user?.email || null, hasLogin: !!user });
}

export async function POST(req) {
  const session = getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { studentId, email, reset } = await req.json();
  const student = await guard(session, studentId);
  if (!student) return NextResponse.json({ error: "Not allowed" }, { status: 403 });

  let user = await db.findOne("user", { linkedStudentId: student.id, role: "student" });
  if (!user) {
    const pass = genPass();
    user = await db.insert("user", { name: student.name, email: email || `${student.id}@student.sharpvisions.in`, password: hashPassword(pass), role: "student", schoolId: student.schoolId, linkedStudentId: student.id });
    return NextResponse.json({ ok: true, email: user.email, password: pass });
  }
  const out = { ok: true, email: user.email };
  const patch = {};
  if (email && email !== user.email) {
    const dupe = await db.findOne("user", { email });
    if (dupe && dupe.id !== user.id) return NextResponse.json({ error: "Email already in use" }, { status: 409 });
    patch.email = email; out.email = email;
  }
  if (reset) { const pass = genPass(); patch.password = hashPassword(pass); out.password = pass; }
  if (Object.keys(patch).length) await db.updateById("user", user.id, patch);
  return NextResponse.json(out);
}
