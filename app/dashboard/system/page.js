import { getContext, requireRole } from "@/lib/access";
import { db } from "@/lib/db";
import Topbar from "@/components/Topbar";
import StatCard from "@/components/StatCard";

export const dynamic = "force-dynamic";

export default async function SystemPage() {
  const ctx = await getContext();
  requireRole(ctx, ["super"]);
  const [users, schools, students] = await Promise.all([db.count("user"), db.count("school"), db.count("student")]);
  const cfg = [
    ["Email (SMTP)", "Configure in .env", "amber"],
    ["SMS Gateway", "Not connected", "gray"],
    ["Database", "PostgreSQL · Neon", "green"],
    ["Auth", "JWT · httpOnly cookie", "green"],
    ["Domain", "sharpvisions.in", "green"],
    ["AI Insights", "Roadmap", "gray"],
  ];

  return (
    <>
      <Topbar title="System" sub="Platform configuration & health" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        <StatCard icon="check" color="forest" value="Online" label="Status" />
        <StatCard icon="school" color="sky" value={schools} label="Schools" />
        <StatCard icon="users" color="violet" value={users} label="Users" />
        <StatCard icon="students" color="amber" value={students} label="Students" />
      </div>
      <div className="card p-5">
        <h3 className="font-bold mb-3">Integrations</h3>
        {cfg.map((c, i) => (
          <div key={i} className="flex items-center justify-between py-3 border-b border-line/60 last:border-0">
            <span className="font-semibold text-sm">{c[0]}</span>
            <span className={`pill pill-${c[2]}`}>{c[1]}</span>
          </div>
        ))}
      </div>
    </>
  );
}
