import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { hashPassword } from "@/lib/auth";
import { attachAuthCookie } from "@/lib/setAuthCookie";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req) {
  try {
    const { schoolName, name, email, password } = await req.json();
    if (!schoolName || !name || !email || !password)
      return NextResponse.json({ error: "All fields are required" }, { status: 400 });
    const mail = email.toLowerCase().trim();
    if (await db.findOne("user", { email: mail }))
      return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });

    const school = await db.insert("school", {
      name: schoolName, city: "", planId: null, plan: "",
      status: "trial", renewsAt: new Date(Date.now() + 14 * 864e5),
      rolePermissions: { teacher: [], student: [], parent: [] },
    });
    const user = await db.insert("user", { name, email: mail, password: hashPassword(password), role: "school_admin", schoolId: school.id });

    const res = NextResponse.json({ ok: true, role: "school_admin" }, { status: 201 });
    return attachAuthCookie(res, user);
  } catch (e) {
    return NextResponse.json({ error: "Could not create account" }, { status: 500 });
  }
}
