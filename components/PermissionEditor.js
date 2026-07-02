"use client";
import { useState } from "react";
import Icon from "@/components/Icon";
import { useRouter } from "next/navigation";
import { featuresForRole } from "@/lib/features";

const ROLE_META = [
  ["teacher", "Teachers"],
  ["student", "Students"],
  ["parent", "Parents"],
];

export default function PermissionEditor({ planFeatures, current }) {
  const router = useRouter();
  const [perms, setPerms] = useState({
    teacher: current?.teacher || [],
    student: current?.student || [],
    parent: current?.parent || [],
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const planSet = new Set(planFeatures);

  function toggle(role, key) {
    setSaved(false);
    setPerms((p) => {
      const has = p[role].includes(key);
      return { ...p, [role]: has ? p[role].filter((k) => k !== key) : [...p[role], key] };
    });
  }

  async function save() {
    setSaving(true);
    await fetch("/api/permissions", {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rolePermissions: perms }),
    });
    setSaving(false); setSaved(true);
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <div className="grid lg:grid-cols-3 gap-4">
        {ROLE_META.map(([role, label]) => {
          // only features that (a) the plan includes and (b) apply to this role
          const options = featuresForRole(role).filter((f) => planSet.has(f.key));
          return (
            <div key={role} className="card p-5">
              <h3 className="font-bold mb-3">{label}</h3>
              {options.length === 0 && <p className="text-ink-muted text-sm">No applicable modules in your current plan.</p>}
              <div className="space-y-1.5">
                {options.map((f) => {
                  const on = perms[role].includes(f.key);
                  return (
                    <button key={f.key} onClick={() => toggle(role, f.key)}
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
            </div>
          );
        })}
      </div>
      <button className="btn-primary" disabled={saving} onClick={save}>
        {saving ? "Saving…" : saved ? "✓ Saved" : "Save role access"}
      </button>
    </div>
  );
}
