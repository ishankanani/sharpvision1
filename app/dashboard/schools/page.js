import { getContext, requireRole } from "@/lib/access";
import { db, ser } from "@/lib/db";
import Pill from "@/components/Pill";
import Topbar from "@/components/Topbar";
import { AddSchoolForm } from "@/components/Forms";
import SchoolControls from "@/components/SchoolControls";

export const dynamic = "force-dynamic";
const inr = (n) => "₹" + Number(n).toLocaleString("en-IN");
const initials = (s) => s.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();

export default async function SchoolsPage() {
  const ctx = await getContext();
  requireRole(ctx, ["super"]);
  const schools = ser(await db.findMany("school", {}, { orderBy: { createdAt: "desc" } }));
  const plans = ser(await db.findMany("plan", {}, { orderBy: { price: "asc" } }));
  const priceOf = Object.fromEntries(plans.map((p) => [String(p._id), p.price]));
  const counts = {};
  for (const s of schools) counts[s._id] = await db.count("student", { schoolId: s._id });
  const plansJSON = JSON.parse(JSON.stringify(plans));

  return (
    <>
      <div className="flex items-center justify-between flex-wrap gap-3">
        <Topbar title="School Management" sub={`${schools.length} schools on the platform`} />
        <AddSchoolForm plans={plansJSON} />
      </div>
      <div className="card p-5 mt-2 overflow-x-auto">
        <table className="w-full text-sm min-w-[820px]">
          <thead><tr className="text-[11px] uppercase tracking-wide text-ink-muted">
            <th className="text-left pb-3 font-bold">School</th><th className="text-left pb-3 font-bold">City</th>
            <th className="text-left pb-3 font-bold">Students</th><th className="text-left pb-3 font-bold">Revenue/mo</th>
            <th className="text-left pb-3 font-bold">Status</th><th className="text-left pb-3 font-bold">Plan & Status</th>
          </tr></thead>
          <tbody>
            {schools.map((s) => (
              <tr key={s._id} className="border-t border-line/60 hover:bg-ivory">
                <td className="py-3 font-bold flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-lg bg-forest-tint text-forest grid place-items-center text-xs font-extrabold">{initials(s.name)}</span>{s.name}</td>
                <td className="py-3 text-ink-soft">{s.city || "—"}</td>
                <td className="py-3 tnum">{(counts[s._id] || 0).toLocaleString("en-IN")}</td>
                <td className="py-3 tnum font-bold">{s.status === "active" ? inr(priceOf[String(s.planId)] || 0) : "—"}</td>
                <td className="py-3"><Pill k={s.status} /></td>
                <td className="py-3"><SchoolControls school={JSON.parse(JSON.stringify(s))} plans={plansJSON} /></td>
              </tr>
            ))}
            {!schools.length && <tr><td colSpan={6} className="py-8 text-center text-ink-muted">No schools yet. Click "Add School".</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
