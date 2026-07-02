import { getContext, requireFeature } from "@/lib/access";
import ResourcePage from "@/components/ResourcePage";
export const dynamic = "force-dynamic";
export default async function HostelPage() {
  const ctx = await getContext();
  await requireFeature(ctx, "hostel");
  return <ResourcePage type="hostel" title="Hostel" icon="hostel" intro="Room allocation & occupancy"
    canManage={ctx.session.role === "school_admin"}
    fields={[{ name: "room", label: "Room No." }, { name: "block", label: "Block" }, { name: "occupant", label: "Allocated To" }, { name: "beds", label: "Beds", type: "number" }]} />;
}
