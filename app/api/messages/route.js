import { NextResponse } from "next/server";
import { db, ser, sql } from "@/lib/db";
import { getSession } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const s = getSession();
  if (!s) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const q = sql();
  const messages = await q`select * from message where "toId" = ${s.id} or "fromId" = ${s.id} order by "createdAt" desc limit 100`;
  const people = await db.findMany("user", { schoolId: s.schoolId, id: { not: s.id } });
  const contacts = people.map((u) => ({ _id: u.id, name: u.name, role: u.role }));
  return NextResponse.json({ messages: ser(messages), contacts, me: s.id });
}

export async function POST(req) {
  const s = getSession();
  if (!s) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { toId, body } = await req.json();
  if (!toId || !body) return NextResponse.json({ error: "Recipient and message required" }, { status: 400 });
  const to = await db.findById("user", toId);
  if (!to || String(to.schoolId) !== String(s.schoolId))
    return NextResponse.json({ error: "Invalid recipient" }, { status: 400 });
  const msg = await db.insert("message", { schoolId: s.schoolId, fromId: s.id, fromName: s.name, toId, toName: to.name, body });
  return NextResponse.json({ ok: true, message: ser(msg) }, { status: 201 });
}
