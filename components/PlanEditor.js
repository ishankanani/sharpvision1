"use client";
import { useState } from "react";
import Icon from "@/components/Icon";
import { useRouter } from "next/navigation";
import { FEATURES } from "@/lib/features";

export default function PlanEditor({ plans }) {
  const router = useRouter();
  const [list, setList] = useState(plans);
  const [savingId, setSavingId] = useState("");
  const [creating, setCreating] = useState(false);
  const [draft, setDraft] = useState({ name: "", price: "", cycle: "monthly" });

  function toggle(planId, key) {
    setList((l) => l.map((p) => {
      if (p._id !== planId) return p;
      const has = p.features.includes(key);
      return { ...p, features: has ? p.features.filter((k) => k !== key) : [...p.features, key] };
    }));
  }

  async function save(plan) {
    setSavingId(plan._id);
    await fetch("/api/plans", {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ planId: plan._id, price: Number(plan.price) || 0, cycle: plan.cycle, features: plan.features }),
    });
    setSavingId("");
    router.refresh();
  }

  async function create() {
    if (!draft.name) return;
    await fetch("/api/plans", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...draft, price: Number(draft.price) || 0, features: [] }),
    });
    setCreating(false); setDraft({ name: "", price: "", cycle: "monthly" });
    router.refresh();
  }

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <button className="btn-primary text-sm" onClick={() => setCreating(true)}>New Plan</button>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        {list.map((plan) => (
          <div key={plan._id} className="card p-5">
            <div className="flex items-center justify-between mb-1">
              <h3 className="font-display text-xl font-semibold">{plan.name}</h3>
              <span className="pill pill-violet">{plan.features.length} modules</span>
            </div>
            <div className="flex items-center gap-2 mb-4">
              <span className="text-ink-muted text-sm">₹</span>
              <input className="input w-28 py-1.5" type="number" value={plan.price}
                onChange={(e) => setList((l) => l.map((p) => p._id === plan._id ? { ...p, price: e.target.value } : p))} />
              <select className="input w-auto py-1.5" value={plan.cycle}
                onChange={(e) => setList((l) => l.map((p) => p._id === plan._id ? { ...p, cycle: e.target.value } : p))}>
                <option value="monthly">/mo</option><option value="yearly">/yr</option>
              </select>
            </div>

            <p className="text-[11px] font-bold uppercase tracking-wide text-ink-muted mb-2">Included modules</p>
            <div className="space-y-1.5 mb-4">
              {FEATURES.map((f) => {
                const on = plan.features.includes(f.key);
                return (
                  <button key={f.key} onClick={() => toggle(plan._id, f.key)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-semibold transition border
                      ${on ? "bg-forest-tint border-forest/30 text-forest" : "bg-ivory border-line text-ink-muted"}`}>
                    <Icon name={f.icon} className="w-4 h-4" /><span className="flex-1 text-left">{f.label}</span>
                    <span className={`w-9 h-5 rounded-full relative transition ${on ? "bg-forest" : "bg-line"}`}>
                      <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition ${on ? "left-[18px]" : "left-0.5"}`} />
                    </span>
                  </button>
                );
              })}
            </div>
            <button className="btn-primary w-full" disabled={savingId === plan._id} onClick={() => save(plan)}>
              {savingId === plan._id ? "Saving…" : "Save plan"}
            </button>
          </div>
        ))}
      </div>

      {creating && (
        <div className="fixed inset-0 z-50 bg-black/40 grid place-items-center p-4" onClick={() => setCreating(false)}>
          <div className="card p-6 w-full max-w-sm space-y-3" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-display text-xl font-semibold">New Membership Plan</h3>
            <input className="input" placeholder="Plan name" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
            <input className="input" type="number" placeholder="Price (₹)" value={draft.price} onChange={(e) => setDraft({ ...draft, price: e.target.value })} />
            <select className="input" value={draft.cycle} onChange={(e) => setDraft({ ...draft, cycle: e.target.value })}>
              <option value="monthly">Monthly</option><option value="yearly">Yearly</option>
            </select>
            <button className="btn-primary w-full" onClick={create}>Create plan</button>
          </div>
        </div>
      )}
    </div>
  );
}
