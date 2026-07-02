import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { effectiveFeatures, navItems } from "@/lib/features";

// Load everything a dashboard page needs in one call.
export async function getContext() {
  const session = getSession();
  if (!session) return null;

  let school = null;
  let plan = null;
  if (session.schoolId) {
    school = await db.findById("school", session.schoolId);
    if (school?.planId) plan = await db.findById("plan", school.planId);
  }
  const features = effectiveFeatures(session, school, plan);
  const nav = navItems(session, features);
  return { session, school, plan, features, nav };
}

// Page-level guard: call inside a server page.
// Redirects to /dashboard if the user's plan/role doesn't include the feature.
export async function requireFeature(ctx, featureKey) {
  if (!ctx) redirect("/login");
  if (ctx.session.role === "super") return; // super bypasses feature gates
  if (!ctx.features.includes(featureKey)) redirect("/dashboard");
}

// Role guard for admin-only / super-only pages.
export function requireRole(ctx, roles) {
  if (!ctx) redirect("/login");
  if (!roles.includes(ctx.session.role)) redirect("/dashboard");
}
