import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { defaultRolePermissions } from "@/lib/features";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req) {
  const s = getSession();
  if (!s || s.role !== "school_admin")
    return NextResponse.json({ error: "Only a school can buy a membership" }, { status: 403 });
  const { planId } = await req.json();
  const plan = await db.findById("plan", planId);
  if (!plan) return NextResponse.json({ error: "Plan not found" }, { status: 404 });
  await db.updateById("school", s.schoolId, {
    planId: plan.id, plan: plan.name, status: "active",
    renewsAt: new Date(Date.now() + (plan.cycle === "yearly" ? 365 : 30) * 864e5),
    rolePermissions: defaultRolePermissions(plan.features),
  });
  return NextResponse.json({ ok: true });
}
