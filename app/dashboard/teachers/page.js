import { getContext, requireRole } from "@/lib/access";
import { db, ser } from "@/lib/db";
import Topbar from "@/components/Topbar";
import TeacherCreate from "@/components/TeacherCreate";

export const dynamic = "force-dynamic";
const initials = (s) => s.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();

export default async function TeachersPage() {
  const ctx = await getContext();
  requireRole(ctx, ["school_admin"]);
  const teachers = ser(await db.findMany("user", { schoolId: ctx.session.schoolId, role: "teacher" }));
  const assigns = await db.findMany("teachingassignment", { schoolId: ctx.session.schoolId });
  const [clsList, subList] = await Promise.all([
    db.findMany("schoolclass", { schoolId: ctx.session.schoolId }),
    db.findMany("subject", { schoolId: ctx.session.schoolId }),
  ]);
  const clsName = Object.fromEntries(clsList.map((c) => [c.id, c.name]));
  const subName = Object.fromEntries(subList.map((c) => [c.id, c.name]));
  const byTeacher = {};
  for (const a of assigns) {
    const k = String(a.teacherId);
    (byTeacher[k] ||= []).push(`${subName[a.subjectId]} · ${clsName[a.classId]}`);
  }

  return (
    <>
      <Topbar title="Teachers" sub={`${teachers.length} teaching staff`}>
        <TeacherCreate />
      </Topbar>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm min-w-[520px]">
          <thead><tr className="text-[11px] uppercase tracking-wider text-ink-muted border-b border-line">
            <th className="text-left px-5 py-3.5 font-bold">Teacher</th><th className="text-left py-3.5 font-bold">Email</th><th className="text-left px-5 py-3.5 font-bold">Teaches</th>
          </tr></thead>
          <tbody>
            {teachers.map((t) => (
              <tr key={t._id} className="border-b border-line/60 last:border-0 hover:bg-ivory/60">
                <td className="px-5 py-3.5 font-semibold flex items-center gap-3">
                  <span className="w-8 h-8 rounded-lg bg-forest-tint text-forest grid place-items-center text-xs font-bold">{initials(t.name)}</span>{t.name}</td>
                <td className="py-3.5 text-ink-soft">{t.email}</td>
                <td className="px-5 py-3.5">
                  <div className="flex flex-wrap gap-1.5">
                    {(byTeacher[String(t._id)] || []).map((s, i) => <span key={i} className="pill pill-gray">{s}</span>)}
                    {!byTeacher[String(t._id)] && <span className="text-ink-muted text-xs">No subjects yet</span>}
                  </div>
                </td>
              </tr>
            ))}
            {!teachers.length && <tr><td colSpan={3} className="py-10 text-center text-ink-muted">No teachers yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
