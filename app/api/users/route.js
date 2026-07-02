import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession, hashPassword } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req) {
  const s = getSession();
  if (!s) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const role = new URL(req.url).searchParams.get("role");
  const filter = s.role === "super" ? {} : { schoolId: s.schoolId };
  if (role) filter.role = role;
  const users = await db.findMany("user", filter, { orderBy: { createdAt: "desc" } });
  const safe = users.map((u) => ({ _id: u.id, name: u.name, email: u.email, role: u.role, schoolId: u.schoolId }));
  return NextResponse.json({ users: safe });
}

export async function POST(req) {
  const s = getSession();
  if (!s) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { name, email, password, role, schoolId } = await req.json();
  if (!name || !email || !password || !role)
    return NextResponse.json({ error: "All fields required" }, { status: 400 });

  let targetSchool = schoolId;
  if (s.role === "super") { /* allowed */ }
  else if (s.role === "school_admin" && ["teacher", "student", "parent"].includes(role)) targetSchool = s.schoolId;
  else return NextResponse.json({ error: "Not allowed" }, { status: 403 });

  const mail = email.toLowerCase().trim();
  if (await db.findOne("user", { email: mail })) return NextResponse.json({ error: "Email already in use" }, { status: 409 });
  const user = await db.insert("user", { name, email: mail, password: hashPassword(password), role, schoolId: role === "super" ? null : targetSchool });
  return NextResponse.json({ ok: true, user: { id: user.id, name, email: mail, role } }, { status: 201 });
}
