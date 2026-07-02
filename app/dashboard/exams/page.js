import { getContext, requireFeature } from "@/lib/access";
import Topbar from "@/components/Topbar";
import ExamsClient from "@/components/ExamsClient";

export const dynamic = "force-dynamic";

const TITLE = { school_admin: "Examinations", teacher: "Marks Entry", student: "My Results", parent: "Results" };

export default async function ExamsPage() {
  const ctx = await getContext();
  await requireFeature(ctx, "exams");
  const role = ctx.session.role;
  return (
    <>
      <Topbar title={TITLE[role] || "Examinations"} sub="Schedule exams, enter marks, view results" />
      <ExamsClient role={role} linkedStudentId={ctx.session.linkedStudentId || null} studentName={ctx.session.name} />
    </>
  );
}
