import { getContext } from "@/lib/access";
import { db, ser, sql } from "@/lib/db";
import StatCard from "@/components/StatCard";
import Pill from "@/components/Pill";
import Topbar from "@/components/Topbar";
import Link from "next/link";
import Icon from "@/components/Icon";
import { PlanDonut, RevenueBars, StudentBars } from "@/components/DashCharts";

export const dynamic = "force-dynamic";
const inr = (n) => "₹" + Number(n).toLocaleString("en-IN");
const initials = (s) => s.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();

export default async function DashboardHome() {
  const ctx = await getContext();
  switch (ctx.session.role) {
    case "super": return <SuperDash />;
    case "school_admin": return <SchoolDash ctx={ctx} />;
    case "teacher": return <TeacherDash ctx={ctx} />;
    default: return <StudentDash ctx={ctx} />;
  }
}

/* ---------------- SUPER ---------------- */
async function SuperDash() {
  const schools = ser(await db.findMany("school", {}, { orderBy: { createdAt: "desc" } }));
  const plans = ser(await db.findMany("plan"));
  const priceOf = Object.fromEntries(plans.map((p) => [String(p._id), p.price]));
  const studentCount = await db.count("student");
  const userCount = await db.count("user");
  const revenue = schools.filter((s) => s.status === "active").reduce((a, s) => a + (priceOf[String(s.planId)] || 0), 0);
  const planSplit = plans.map((p) => ({ plan: p.name, count: schools.filter((s) => String(s.planId) === String(p._id)).length }));
  const revBars = schools.slice(0, 6).map((s) => ({ label: s.name.split(" ")[0], value: priceOf[String(s.planId)] || 0 }));

  return (
    <>
      <Topbar title="Platform Overview" sub="Super Admin · all schools" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        <StatCard icon="school" color="forest" value={schools.length} label="Total Schools" />
        <StatCard icon="students" color="sky" value={studentCount.toLocaleString("en-IN")} label="Students" />
        <StatCard icon="users" color="violet" value={userCount} label="User Accounts" />
        <StatCard icon="revenue" color="amber" value={inr(revenue)} label="Revenue / month" />
      </div>
      <div className="grid lg:grid-cols-[1.6fr_1fr] gap-4 mb-5">
        <div className="card p-5"><h3 className="font-bold mb-3">Revenue by School</h3>
          <RevenueBars data={revBars.length ? revBars : [{ label: "—", value: 0 }]} /></div>
        <div className="card p-5"><h3 className="font-bold mb-3">Schools by Plan</h3>
          <PlanDonut data={planSplit} /></div>
      </div>
      <div className="card p-5"><h3 className="font-bold mb-3">Schools</h3>
        <table className="w-full text-sm"><thead><tr className="text-[11px] uppercase tracking-wide text-ink-muted">
          <th className="text-left pb-3 font-bold">School</th><th className="text-left pb-3 font-bold">City</th>
          <th className="text-left pb-3 font-bold">Plan</th><th className="text-left pb-3 font-bold">Status</th></tr></thead>
          <tbody>{schools.map((s) => (
            <tr key={s._id} className="border-t border-line/60">
              <td className="py-3 font-bold flex items-center gap-2.5"><span className="w-8 h-8 rounded-lg bg-forest-tint text-forest grid place-items-center text-xs font-extrabold">{initials(s.name)}</span>{s.name}</td>
              <td className="py-3 text-ink-soft">{s.city || "—"}</td><td className="py-3"><Pill k={s.plan || "—"} /></td><td className="py-3"><Pill k={s.status} /></td>
            </tr>))}</tbody></table>
        <Link href="/dashboard/schools" className="btn-ghost w-full justify-center mt-4">Manage schools →</Link>
      </div>
    </>
  );
}

/* ---------------- SCHOOL ADMIN ---------------- */
async function SchoolDash({ ctx }) {
  const sid = ctx.session.schoolId;
  const students = ser(await db.findMany("student", { schoolId: sid }, { orderBy: { createdAt: "desc" } }));
  const teachers = await db.count("user", { schoolId: sid, role: "teacher" });
  const fees = await db.findMany("fee", { schoolId: sid });
  const collected = fees.reduce((a, f) => a + f.paid, 0);
  const billed = fees.reduce((a, f) => a + f.amount, 0);
  const feePct = billed ? Math.round((collected / billed) * 100) : 0;
  const avgAtt = students.length ? Math.round(students.reduce((a, s) => a + s.attendancePct, 0) / students.length) : 0;
  const ann = ser(await sql()`select * from announcement where ("schoolId" is null or "schoolId" = ${sid}) order by "createdAt" desc limit 5`);
  const perf = students.slice(0, 5).map((s) => ({ name: s.name.split(" ")[0], avg: s.average }));

  return (
    <>
      <Topbar title={ctx.school?.name || "School Dashboard"} sub={`School Admin · ${ctx.plan?.name || "no"} plan`} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        <StatCard icon="students" color="forest" value={students.length} label="Students" />
        <StatCard icon="teachers" color="sky" value={teachers} label="Teachers" />
        <StatCard icon="attendance" color="amber" value={avgAtt + "%"} label="Avg Attendance" />
        <StatCard icon="fees" color="violet" value={inr(collected)} label="Fees Collected" />
      </div>
      <div className="grid lg:grid-cols-[1.6fr_1fr] gap-4 mb-5">
        <div className="card p-5"><h3 className="font-bold mb-3">Top Student Averages</h3>
          {perf.length ? <StudentBars data={perf} /> : <div className="grid place-items-center h-[200px] text-ink-muted text-sm">No students yet</div>}</div>
        <div className="card p-5"><h3 className="font-bold mb-3">Fee Collection</h3>
          <div className="text-center py-4"><div className="font-display text-5xl font-semibold text-forest">{feePct}%</div><div className="text-ink-muted text-sm font-semibold">collected</div></div>
          <div className="h-2.5 bg-ivory-2 rounded-full overflow-hidden"><div className="h-full bg-forest rounded-full" style={{ width: feePct + "%" }} /></div>
          <div className="flex justify-between text-sm mt-3 font-semibold"><span className="text-forest">{inr(collected)} paid</span><span className="text-coral">{inr(billed - collected)} due</span></div></div>
      </div>
      <div className="card p-5"><h3 className="font-bold mb-3">Announcements</h3>
        {ann.map((a) => (<div key={a._id} className="flex items-center gap-3 py-3 border-b border-line/60 last:border-0">
          <span className="w-9 h-9 rounded-lg bg-gold-tint text-gold-deep grid place-items-center shrink-0"><Icon name="announcements" className="w-4 h-4" /></span>
          <div className="flex-1 min-w-0"><b className="text-sm block truncate">{a.title}</b><span className="text-xs text-ink-muted">{a.author}</span></div></div>))}
        {!ann.length && <p className="text-ink-muted text-sm py-4">No announcements yet.</p>}</div>
    </>
  );
}

/* ---------------- TEACHER ---------------- */
async function TeacherDash({ ctx }) {
  const sid = ctx.session.schoolId;
  const studentCount = await db.count("student", { schoolId: sid });
  const ann = ser(await sql()`select * from announcement where ("schoolId" is null or "schoolId" = ${sid}) order by "createdAt" desc limit 4`);

  return (
    <>
      <Topbar title={`Good day, ${ctx.session.name.split(" ")[0]} `} sub={`Teacher · ${ctx.school?.name || ""}`} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        <StatCard icon="students" color="forest" value={studentCount} label="Students" />
        <StatCard icon="materials" color="sky" value={ctx.features.length} label="Tools enabled" />
        <StatCard icon="check" color="amber" value="Open" label="Attendance" />
        <StatCard icon="exams" color="violet" value="Ready" label="Marks entry" />
      </div>
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="card p-5"><h3 className="font-bold mb-3">Quick actions</h3>
          <div className="space-y-2">
            {ctx.features.includes("attendance") && <Link href="/dashboard/attendance" className="btn-ghost w-full justify-start">✅ Mark today's attendance</Link>}
            {ctx.features.includes("exams") && <Link href="/dashboard/exams" className="btn-ghost w-full justify-start">Enter exam marks</Link>}
            {ctx.features.includes("materials") && <Link href="/dashboard/materials" className="btn-ghost w-full justify-start">Upload study material</Link>}
            {ctx.features.includes("messaging") && <Link href="/dashboard/messages" className="btn-ghost w-full justify-start">Message a parent</Link>}
          </div></div>
        <div className="card p-5"><h3 className="font-bold mb-3">Announcements</h3>
          {ann.map((a) => (<div key={a._id} className="flex items-center gap-3 py-3 border-b border-line/60 last:border-0">
            <span className="w-9 h-9 rounded-lg bg-gold-tint text-gold-deep grid place-items-center shrink-0"><Icon name="announcements" className="w-4 h-4" /></span>
            <div className="flex-1 min-w-0"><b className="text-sm block truncate">{a.title}</b><span className="text-xs text-ink-muted">{a.author}</span></div></div>))}
          {!ann.length && <p className="text-ink-muted text-sm py-4">Nothing new.</p>}</div>
      </div>
    </>
  );
}

/* ---------------- STUDENT / PARENT ---------------- */
async function StudentDash({ ctx }) {
  const sid = ctx.session.schoolId;
  const linkedId = ctx.session.linkedStudentId;
  const isParent = ctx.session.role === "parent";
  const student = linkedId ? ser(await db.findById("student", linkedId)) : null;
  const fees = linkedId ? await db.findMany("fee", { studentId: linkedId }) : [];
  const feePaid = fees.length && fees.every((f) => f.status === "paid");
  const ann = ser(await sql()`select * from announcement where ("schoolId" is null or "schoolId" = ${sid}) order by "createdAt" desc limit 5`);

  return (
    <>
      <Topbar title={isParent ? `${student?.name || "Your child"}'s Overview` : `Hi ${ctx.session.name.split(" ")[0]} `}
        sub={ctx.school?.name || ""} />
      {!student ? (
        <div className="card p-6 text-ink-soft">This account isn't linked to a student record yet. Ask your school admin to link it.</div>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
            <StatCard icon="reports" color="forest" value={student.average + "%"} label="Average" />
            <StatCard icon="attendance" color="sky" value={student.attendancePct + "%"} label="Attendance" />
            <StatCard icon="fees" color={feePaid ? "forest" : "coral"} value={feePaid ? "Paid" : "Due"} label="Fees" />
            <StatCard icon="school" color="violet" value={student.className || "—"} label="Class" />
          </div>
          <div className="grid lg:grid-cols-2 gap-4">
            <div className="card p-5"><h3 className="font-bold mb-3">Quick links</h3>
              <div className="space-y-2">
                {ctx.features.includes("exams") && <Link href="/dashboard/exams" className="btn-ghost w-full justify-start">View results & report card</Link>}
                {ctx.features.includes("fees") && <Link href="/dashboard/fees" className="btn-ghost w-full justify-start">Fee status & payment</Link>}
                {ctx.features.includes("materials") && <Link href="/dashboard/materials" className="btn-ghost w-full justify-start">Study material</Link>}
                {ctx.features.includes("messaging") && <Link href="/dashboard/messages" className="btn-ghost w-full justify-start">Message a teacher</Link>}
              </div></div>
            <div className="card p-5"><h3 className="font-bold mb-3">Announcements</h3>
              {ann.map((a) => (<div key={a._id} className="flex items-center gap-3 py-3 border-b border-line/60 last:border-0">
                <span className="w-9 h-9 rounded-lg bg-gold-tint text-gold-deep grid place-items-center shrink-0"><Icon name="announcements" className="w-4 h-4" /></span>
                <div className="flex-1 min-w-0"><b className="text-sm block truncate">{a.title}</b><span className="text-xs text-ink-muted">{a.author}</span></div></div>))}
              {!ann.length && <p className="text-ink-muted text-sm py-4">Nothing new.</p>}</div>
          </div>
        </>
      )}
    </>
  );
}
