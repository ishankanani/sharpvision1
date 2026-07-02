import { getContext, requireRole } from "@/lib/access";
import { db, ser } from "@/lib/db";
import Topbar from "@/components/Topbar";
import PlanEditor from "@/components/PlanEditor";

export const dynamic = "force-dynamic";

export default async function PlansPage() {
  const ctx = await getContext();
  requireRole(ctx, ["super"]);
  const plans = ser(await db.findMany("plan", {}, { orderBy: { price: "asc" } }));

  return (
    <>
      <Topbar title="Membership Plans" sub="Toggle the modules each plan includes — changes apply to every school on that plan instantly" />
      <PlanEditor plans={JSON.parse(JSON.stringify(plans))} />
    </>
  );
}
