import { getContext, requireFeature } from "@/lib/access";
import ResourcePage from "@/components/ResourcePage";
export const dynamic = "force-dynamic";
export default async function TransportPage() {
  const ctx = await getContext();
  await requireFeature(ctx, "transport");
  return <ResourcePage type="transport" title="Transport" icon="transport" intro="Vehicles, routes & drivers"
    canManage={ctx.session.role === "school_admin"}
    fields={[{ name: "route", label: "Route" }, { name: "vehicle", label: "Vehicle No." }, { name: "driver", label: "Driver" }, { name: "capacity", label: "Capacity", type: "number" }]} />;
}
