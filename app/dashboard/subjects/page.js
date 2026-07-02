import { getContext, requireRole } from "@/lib/access";
import Topbar from "@/components/Topbar";
import SubjectsClient from "@/components/SubjectsClient";
export const dynamic = "force-dynamic";
export default async function SubjectsPage() {
  const ctx = await getContext();
  requireRole(ctx, ["school_admin"]);
  return (<><Topbar title="Subjects" sub="The subjects taught across your school" /><SubjectsClient /></>);
}
