import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { attachAuthCookie } from "@/lib/setAuthCookie";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId)
    return NextResponse.json({ error: "Google sign-in isn't configured yet. Add GOOGLE_CLIENT_ID to enable it." }, { status: 501 });
  try {
    const { credential } = await req.json();
    if (!credential) return NextResponse.json({ error: "Missing Google credential" }, { status: 400 });

    const r = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${credential}`);
    if (!r.ok) return NextResponse.json({ error: "Invalid Google token" }, { status: 401 });
    const info = await r.json();
    if (info.aud !== clientId) return NextResponse.json({ error: "Token audience mismatch" }, { status: 401 });

    const user = await db.findOne("user", { email: (info.email || "").toLowerCase() });
    if (!user)
      return NextResponse.json({ error: "No account is linked to this Google email. Ask your school admin or sign up first." }, { status: 404 });

    const res = NextResponse.json({ ok: true, role: user.role });
    return attachAuthCookie(res, user);
  } catch {
    return NextResponse.json({ error: "Google sign-in failed" }, { status: 500 });
  }
}
