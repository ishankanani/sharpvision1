import { getContext } from "@/lib/access";
import { db, ser } from "@/lib/db";
import Topbar from "@/components/Topbar";
import { AddStudentForm } from "@/components/Forms";
import StudentsTable from "@/components/StudentsTable";

export const dynamic = "force-dynamic";

export default async function StudentsPage() {
  const ctx = await getContext();
  const session = ctx.session;
  const isSuper = session.role === "super";
  const filter = isSuper ? {} : { schoolId: session.schoolId };
  const students = ser(await db.findMany("student", filter, { orderBy: { createdAt: "desc" } }));
  const schools = isSuper ? ser(await db.findMany("school")) : [];
  const classes = !isSuper ? ser(await db.findMany("schoolclass", { schoolId: session.schoolId }, { orderBy: { name: "asc" } })) : [];
  const canAdd = ["super", "school_admin"].includes(session.role);

  return (
    <>
      <div className="flex items-center justify-between flex-wrap gap-3">
        <Topbar title="Students" sub={`${students.length} enrolled`} />
        {canAdd && <AddStudentForm schools={JSON.parse(JSON.stringify(schools))} classes={JSON.parse(JSON.stringify(classes))} lockedSchoolId={isSuper ? null : session.schoolId} />}
      </div>
      <StudentsTable students={JSON.parse(JSON.stringify(students))} classes={JSON.parse(JSON.stringify(classes))} canManage={canAdd} />
    </>
  );
}
