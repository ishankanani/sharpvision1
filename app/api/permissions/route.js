import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PATCH(req) {
  const s = getSession();
  if (!s || s.role !== "school_admin") return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  const { rolePermissions } = await req.json();
  const school = await db.findById("school", s.schoolId);
  const plan = school?.planId ? await db.findById("plan", school.planId) : null;
  const allowed = new Set(plan?.features || []);
  const clean = {};
  for (const role of ["teacher", "student", "parent"]) {
    clean[role] = (rolePermissions?.[role] || []).filter((k) => allowed.has(k));
  }
  await db.updateById("school", school.id, { rolePermissions: clean });
  return NextResponse.json({ ok: true, rolePermissions: clean });
}
