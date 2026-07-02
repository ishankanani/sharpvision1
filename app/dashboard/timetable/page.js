import { getContext, requireFeature } from "@/lib/access";
import { db } from "@/lib/db";
import Topbar from "@/components/Topbar";
import TimetableClient from "@/components/TimetableClient";

export const dynamic = "force-dynamic";

export default async function TimetablePage() {
  const ctx = await getContext();
  await requireFeature(ctx, "timetable");
  const role = ctx.session.role;

  // resolve the student's class for student/parent read view
  let classId = null;
  if (["student", "parent"].includes(role) && ctx.session.linkedStudentId) {
    const stu = await db.findById("student", ctx.session.linkedStudentId);
    classId = stu?.classId ? String(stu.classId) : null;
  }

  const sub = role === "school_admin" ? "Build the weekly schedule from each class's subject-teacher assignments"
    : role === "teacher" ? "Your teaching schedule across all classes" : "Your weekly class schedule";
  return (
    <>
      <Topbar title="Timetable" sub={sub} />
      <TimetableClient role={role} classId={classId} />
    </>
  );
}
