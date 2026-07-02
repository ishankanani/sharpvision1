import { getContext, requireFeature } from "@/lib/access";
import { db, ser } from "@/lib/db";
import Topbar from "@/components/Topbar";
import StatCard from "@/components/StatCard";

export const dynamic = "force-dynamic";
const inr = (n) => "₹" + Number(n).toLocaleString("en-IN");

export default async function ReportsPage() {
  const ctx = await getContext();
  await requireFeature(ctx, "reports");
  const sid = ctx.session.schoolId;
  const students = ser(await db.findMany("student", { schoolId: sid }));
  const fees = await db.findMany("fee", { schoolId: sid });
  const avgAtt = students.length ? Math.round(students.reduce((a, s) => a + s.attendancePct, 0) / students.length) : 0;
  const avgPerf = students.length ? Math.round(students.reduce((a, s) => a + s.average, 0) / students.length) : 0;
  const collected = fees.reduce((a, f) => a + f.paid, 0);
  const billed = fees.reduce((a, f) => a + f.amount, 0);
  const top = [...students].sort((a, b) => b.average - a.average).slice(0, 5);

  return (
    <>
      <Topbar title="Reports & Analytics" sub="School-wide performance snapshot" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        <StatCard icon="students" color="forest" value={students.length} label="Students" />
        <StatCard icon="attendance" color="sky" value={avgAtt + "%"} label="Avg attendance" />
        <StatCard icon="reports" color="amber" value={avgPerf + "%"} label="Avg performance" />
        <StatCard icon="fees" color="violet" value={billed ? Math.round(collected / billed * 100) + "%" : "—"} label="Fees collected" />
      </div>
      <div className="card p-5">
        <h3 className="font-bold mb-3">Top performers</h3>
        <table className="w-full text-sm">
          <thead><tr className="text-[11px] uppercase tracking-wide text-ink-muted">
            <th className="text-left pb-3 font-bold">Rank</th><th className="text-left pb-3 font-bold">Student</th>
            <th className="text-left pb-3 font-bold">Class</th><th className="text-left pb-3 font-bold">Average</th>
          </tr></thead>
          <tbody>
            {top.map((s, i) => (
              <tr key={s._id} className="border-t border-line/60">
                <td className="py-3 font-bold">{["", "", "", "4", "5"][i]}</td>
                <td className="py-3 font-bold">{s.name}</td>
                <td className="py-3 text-ink-soft">{s.className}</td>
                <td className="py-3 tnum font-bold">{s.average}%</td>
              </tr>
            ))}
            {!top.length && <tr><td colSpan={4} className="py-8 text-center text-ink-muted">No data yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
