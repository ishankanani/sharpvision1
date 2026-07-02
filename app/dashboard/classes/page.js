import { getContext, requireRole } from "@/lib/access";
import Topbar from "@/components/Topbar";
import ClassesClient from "@/components/ClassesClient";
export const dynamic = "force-dynamic";
export default async function ClassesPage() {
  const ctx = await getContext();
  requireRole(ctx, ["school_admin"]);
  return (<><Topbar title="Classes" sub="Create classes, set a class teacher, and assign a teacher to each subject" /><ClassesClient /></>);
}
