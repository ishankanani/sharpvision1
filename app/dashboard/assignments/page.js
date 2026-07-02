import { getContext, requireFeature } from "@/lib/access";
import ResourcePage from "@/components/ResourcePage";
export const dynamic = "force-dynamic";
export default async function AssignmentsPage() {
  const ctx = await getContext();
  await requireFeature(ctx, "assignments");
  const canManage = ["teacher", "school_admin"].includes(ctx.session.role);
  return <ResourcePage type="assignments" title="Assignments" icon="assignments" intro="Tasks set for students"
    canManage={canManage}
    fields={[{ name: "title", label: "Assignment" }, { name: "subject", label: "Subject" }, { name: "className", label: "Class" }, { name: "due", label: "Due Date", type: "date" }]} />;
}
