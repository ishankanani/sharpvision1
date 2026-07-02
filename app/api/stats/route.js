import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession, PLAN_PRICE } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const session = getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (session.role === "super") {
    const schools = await db.findMany("school");
    const revenue = schools.filter((s) => s.status === "active").reduce((sum, s) => sum + (PLAN_PRICE[s.plan] || 0), 0);
    const stats = {
      schools: schools.length,
      students: await db.count("student"),
      users: await db.count("user"),
      revenue,
      planSplit: ["Premium", "Standard", "Basic"].map((p) => ({ plan: p, count: schools.filter((s) => s.plan === p).length })),
    };
    return NextResponse.json({ scope: "super", stats });
  }

  const sid = session.schoolId;
  const fees = await db.findMany("fee", { schoolId: sid });
  const collected = fees.reduce((s, f) => s + f.paid, 0);
  const billed = fees.reduce((s, f) => s + f.amount, 0);
  const stats = {
    students: await db.count("student", { schoolId: sid }),
    teachers: await db.count("user", { schoolId: sid, role: "teacher" }),
    feeCollected: collected,
    feePending: billed - collected,
    feePct: billed ? Math.round((collected / billed) * 100) : 0,
  };
  return NextResponse.json({ scope: "school", stats });
}
