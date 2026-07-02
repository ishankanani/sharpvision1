import { getContext, requireRole } from "@/lib/access";
import ResourcePage from "@/components/ResourcePage";
export const dynamic = "force-dynamic";
export default async function StaffPage() {
  const ctx = await getContext();
  requireRole(ctx, ["school_admin"]);
  return <ResourcePage type="staff" title="Staff" icon="staff" intro="Non-teaching staff & salaries"
    canManage={true}
    fields={[{ name: "name", label: "Name" }, { name: "role", label: "Designation" }, { name: "phone", label: "Phone" }, { name: "salary", label: "Salary (₹)", type: "number" }]} />;
}
