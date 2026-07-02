"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function UserAdmin({ roles, schools = [], lockedSchoolId, ctaLabel = "Add User" }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [v, setV] = useState({
    name: "", email: "", password: "", role: roles[0],
    schoolId: lockedSchoolId || (schools[0]?._id ?? ""),
  });

  async function submit() {
    setBusy(true); setErr("");
    const res = await fetch("/api/users", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...v, schoolId: lockedSchoolId || v.schoolId }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) { setErr(data.error || "Failed"); return; }
    setOpen(false); setV({ ...v, name: "", email: "", password: "" });
    router.refresh();
  }

  return (
    <>
      <button className="btn-primary text-sm" onClick={() => setOpen(true)}>{ctaLabel}</button>
      {open && (
        <div className="fixed inset-0 z-50 bg-black/40 grid place-items-center p-4" onClick={() => setOpen(false)}>
          <div className="card p-6 w-full max-w-md space-y-3" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-display text-xl font-semibold">{ctaLabel}</h3>
            <input className="input" placeholder="Full name" value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} />
            <input className="input" type="email" placeholder="Email" value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} />
            <input className="input" type="text" placeholder="Temporary password" value={v.password} onChange={(e) => setV({ ...v, password: e.target.value })} />
            {roles.length > 1 && (
              <select className="input" value={v.role} onChange={(e) => setV({ ...v, role: e.target.value })}>
                {roles.map((r) => <option key={r} value={r}>{r.replace("_", " ")}</option>)}
              </select>
            )}
            {!lockedSchoolId && v.role !== "super" && schools.length > 0 && (
              <select className="input" value={v.schoolId} onChange={(e) => setV({ ...v, schoolId: e.target.value })}>
                {schools.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
              </select>
            )}
            {err && <p className="pill pill-red w-full justify-center py-2">{err}</p>}
            <button className="btn-primary w-full" disabled={busy} onClick={submit}>{busy ? "Creating…" : "Create"}</button>
          </div>
        </div>
      )}
    </>
  );
}
