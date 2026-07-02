import { getContext, requireFeature } from "@/lib/access";
import Topbar from "@/components/Topbar";
import FeesClient from "@/components/FeesClient";

export const dynamic = "force-dynamic";

export default async function FeesPage() {
  const ctx = await getContext();
  await requireFeature(ctx, "fees");
  return (
    <>
      <Topbar title="Fees" sub={["student", "parent"].includes(ctx.session.role) ? "Pay fees and download receipts" : "Collect fees and issue receipts"} />
      <FeesClient role={ctx.session.role} />
    </>
  );
}
