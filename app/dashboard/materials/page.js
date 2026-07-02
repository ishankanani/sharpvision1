import { getContext, requireFeature } from "@/lib/access";
import ResourcePage from "@/components/ResourcePage";
export const dynamic = "force-dynamic";
export default async function MaterialsPage() {
  const ctx = await getContext();
  await requireFeature(ctx, "materials");
  const canManage = ["teacher", "school_admin"].includes(ctx.session.role);
  return <ResourcePage type="materials" title="Study Material" icon="materials" intro="Notes, documents & resources"
    canManage={canManage}
    fields={[{ name: "title", label: "Title" }, { name: "subject", label: "Subject" }, { name: "className", label: "Class" }, { name: "link", label: "Link / File URL" }]} />;
}
