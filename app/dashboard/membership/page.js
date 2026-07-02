import { getContext, requireRole } from "@/lib/access";
import { db, ser } from "@/lib/db";
import Topbar from "@/components/Topbar";
import BuyPlan from "@/components/BuyPlan";

export const dynamic = "force-dynamic";

export default async function MembershipPage() {
  const ctx = await getContext();
  requireRole(ctx, ["school_admin"]);
  const plans = ser(await db.findMany("plan", { isPublic: true }, { orderBy: { price: "asc" } }));

  return (
    <>
      <Topbar title="Membership" sub="Pick the plan for your school — only schools purchase memberships" />
      <BuyPlan plans={JSON.parse(JSON.stringify(plans))} currentPlanId={ctx.school?.planId ? String(ctx.school.planId) : null} schoolName={ctx.school?.name} />
    </>
  );
}
