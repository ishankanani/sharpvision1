import { getContext, requireRole } from "@/lib/access";
import { db, ser } from "@/lib/db";
import Topbar from "@/components/Topbar";
import StatCard from "@/components/StatCard";
import Pill from "@/components/Pill";

export const dynamic = "force-dynamic";
const inr = (n) => "₹" + Number(n).toLocaleString("en-IN");

export default async function RevenuePage() {
  const ctx = await getContext();
  requireRole(ctx, ["super"]);
  const schools = ser(await db.findMany("school"));
  const plans = ser(await db.findMany("plan"));
  const priceOf = Object.fromEntries(plans.map((p) => [String(p._id), p]));

  const rows = schools.map((s) => {
    const p = s.planId ? priceOf[String(s.planId)] : null;
    const monthly = p ? (p.cycle === "yearly" ? Math.round(p.price / 12) : p.price) : 0;
    return { name: s.name, plan: s.plan || (p?.name ?? "—"), status: s.status, amount: s.status === "active" ? monthly : 0 };
  });
  const mrr = rows.reduce((a, r) => a + r.amount, 0);
  const active = schools.filter((s) => s.status === "active").length;

  return (
    <>
      <Topbar title="Revenue & Billing" sub="Recurring revenue across all schools" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        <StatCard icon="revenue" color="forest" value={inr(mrr)} label="Monthly recurring" />
        <StatCard icon="reports" color="sky" value={inr(mrr * 12)} label="Annualised" />
        <StatCard icon="check" color="amber" value={active} label="Active schools" />
        <StatCard icon="school" color="violet" value={schools.length} label="Total schools" />
      </div>
      <div className="card p-5 overflow-x-auto">
        <h3 className="font-bold mb-3">Revenue by School</h3>
        <table className="w-full text-sm min-w-[520px]">
          <thead><tr className="text-[11px] uppercase tracking-wide text-ink-muted">
            <th className="text-left pb-3 font-bold">School</th><th className="text-left pb-3 font-bold">Plan</th>
            <th className="text-left pb-3 font-bold">Status</th><th className="text-left pb-3 font-bold">Monthly</th>
          </tr></thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className="border-t border-line/60">
                <td className="py-3 font-bold">{r.name}</td>
                <td className="py-3 text-ink-soft">{r.plan}</td>
                <td className="py-3"><Pill k={r.status} /></td>
                <td className="py-3 tnum font-bold">{r.amount ? inr(r.amount) : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
