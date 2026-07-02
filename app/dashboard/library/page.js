import { getContext, requireFeature } from "@/lib/access";
import ResourcePage from "@/components/ResourcePage";
export const dynamic = "force-dynamic";
export default async function LibraryPage() {
  const ctx = await getContext();
  await requireFeature(ctx, "library");
  return <ResourcePage type="library" title="Library" icon="library" intro="Book inventory, issues & returns"
    canManage={ctx.session.role === "school_admin"}
    fields={[{ name: "title", label: "Book Title" }, { name: "author", label: "Author" }, { name: "isbn", label: "ISBN" }, { name: "status", label: "Status", placeholder: "Available / Issued" }]} />;
}
