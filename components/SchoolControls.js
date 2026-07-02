"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function SchoolControls({ school, plans }) {
  const router = useRouter();
  const [planId, setPlanId] = useState(school.planId ? String(school.planId) : "");
  const [status, setStatus] = useState(school.status);
  const [busy, setBusy] = useState(false);

  async function save() {
    setBusy(true);
    await fetch("/api/schools", {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ schoolId: school._id, planId: planId || undefined, status }),
    });
    setBusy(false);
    router.refresh();
  }

  return (
    <div className="flex items-center gap-2">
      <select className="input w-auto py-1.5 text-xs" value={planId} onChange={(e) => setPlanId(e.target.value)}>
        <option value="">No plan</option>
        {plans.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
      </select>
      <select className="input w-auto py-1.5 text-xs" value={status} onChange={(e) => setStatus(e.target.value)}>
        <option value="trial">trial</option><option value="active">active</option><option value="expired">expired</option>
      </select>
      <button onClick={save} disabled={busy} className="btn-primary text-xs px-3 py-1.5">{busy ? "…" : "Save"}</button>
    </div>
  );
}
