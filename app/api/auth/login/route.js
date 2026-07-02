import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { comparePassword, signToken, COOKIE_NAME } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req) {
  try {
    const { email, password } = await req.json();
    if (!email || !password)
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 });

    const user = await db.findOne("user", { email: email.toLowerCase().trim() });
    if (!user || !comparePassword(password, user.password))
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });

    const token = signToken({
      id: user.id, role: user.role,
      schoolId: user.schoolId || null,
      linkedStudentId: user.linkedStudentId || null,
      name: user.name, email: user.email,
    });
    const res = NextResponse.json({ ok: true, user: { name: user.name, role: user.role, email: user.email } });
    res.cookies.set(COOKIE_NAME, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7 });
    return res;
  } catch (e) {
    const msg = String(e?.message || e);
    if (msg.includes("DATABASE_URL"))
      return NextResponse.json({ error: "Server not configured: DATABASE_URL is missing. Add it in your host's environment variables and redeploy." }, { status: 500 });
    if (/ENOTFOUND|ETIMEDOUT|ECONNREFUSED|getaddrinfo|password authentication|does not exist|SASL|self-signed|certificate/i.test(msg))
      return NextResponse.json({ error: "Cannot reach the database. Check DATABASE_URL (Neon connection string) and that the schema was pushed." }, { status: 503 });
    if (!process.env.JWT_SECRET)
      return NextResponse.json({ error: "Server not configured: JWT_SECRET is missing. Add it and redeploy." }, { status: 500 });
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
