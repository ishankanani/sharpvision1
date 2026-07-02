import { NextResponse } from "next/server";
import { db, ser } from "@/lib/db";
import { getSession, hashPassword } from "@/lib/auth";
import { defaultRolePermissions } from "@/lib/features";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const s = getSession();
  if (!s) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const schools = s.role === "super"
    ? await db.findMany("school", {}, { orderBy: { createdAt: "desc" } })
    : await db.findMany("school", { id: s.schoolId });
  return NextResponse.json({ schools: ser(schools) });
}

export async function POST(req) {
  const s = getSession();
  if (!s || s.role !== "super") return NextResponse.json({ error: "Super admin only" }, { status: 403 });
  const { name, city, planId, status, adminEmail } = await req.json();
  if (!name) return NextResponse.json({ error: "School name required" }, { status: 400 });
  const plan = planId ? await db.findById("plan", planId) : null;
  const school = await db.insert("school", {
    name, city: city || "", planId: plan?.id || null, plan: plan?.name || "",
    status: status || "trial", renewsAt: new Date(Date.now() + 30 * 864e5),
    rolePermissions: defaultRolePermissions(plan?.features || []),
  });

  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 16);
  let email = adminEmail || `admin@${slug}.sharpvisions.in`;
  if (await db.findOne("user", { email })) email = `admin.${Math.random().toString(36).slice(2, 6)}@${slug}.sharpvisions.in`;
  const password = "sv" + Math.floor(100000 + Math.random() * 900000);
  await db.insert("user", { name: `${name} Admin`, email, password: hashPassword(password), role: "school_admin", schoolId: school.id });

  return NextResponse.json({ ok: true, school: ser(school), credentials: { email, password } }, { status: 201 });
}

export async function PATCH(req) {
  const s = getSession();
  if (!s || s.role !== "super") return NextResponse.json({ error: "Super admin only" }, { status: 403 });
  const { schoolId, planId, status } = await req.json();
  const school = await db.findById("school", schoolId);
  if (!school) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const update = {};
  if (status) update.status = status;
  if (planId) {
    const plan = await db.findById("plan", planId);
    if (plan) { update.planId = plan.id; update.plan = plan.name; update.rolePermissions = defaultRolePermissions(plan.features); }
  }
  await db.updateById("school", schoolId, update);
  return NextResponse.json({ ok: true });
}
