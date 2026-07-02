"use client";
import { useState } from "react";
import Icon from "@/components/Icon";

const initials = (s) => s.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();

export default function StudentsTable({ students, classes, canManage }) {
  const [cls, setCls] = useState("");
  const [q, setQ] = useState("");
  const [login, setLogin] = useState(null); // student for login modal
  const list = students
    .filter((s) => (cls ? s.className === cls : true))
    .filter((s) => (q ? s.name.toLowerCase().includes(q.toLowerCase()) : true));

  return (
    <>
      <div className="flex items-center gap-3 mb-4 flex-wrap">
        <div className="relative">
          <Icon name="search" className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input className="input pl-9 w-56" placeholder="Search students" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        {classes.length > 0 && (
          <select className="input w-auto" value={cls} onChange={(e) => setCls(e.target.value)}>
            <option value="">All classes</option>
            {classes.map((c) => <option key={c._id} value={c.name}>{c.name}</option>)}
          </select>
        )}
        <span className="text-sm text-ink-muted ml-auto">{list.length} students</span>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm min-w-[620px]">
          <thead><tr className="text-[11px] uppercase tracking-wider text-ink-muted border-b border-line">
            <th className="text-left px-5 py-3.5 font-bold">Student</th><th className="text-left py-3.5 font-bold">Class</th>
            <th className="text-left py-3.5 font-bold">Roll</th><th className="text-left py-3.5 font-bold">Attendance</th>
            <th className="text-left py-3.5 font-bold">Average</th>{canManage && <th className="px-5 py-3.5"></th>}
          </tr></thead>
          <tbody>
            {list.map((s) => (
              <tr key={s._id} className="border-b border-line/60 last:border-0 hover:bg-ivory/60">
                <td className="px-5 py-3.5 font-semibold flex items-center gap-3">
                  <span className="w-8 h-8 rounded-lg bg-forest-tint text-forest grid place-items-center text-xs font-bold">{initials(s.name)}</span>{s.name}</td>
                <td className="py-3.5 text-ink-soft">{s.className || "—"}</td>
                <td className="py-3.5 tnum">{s.roll || "—"}</td>
                <td className="py-3.5"><span className={`pill ${s.attendancePct >= 85 ? "pill-green" : s.attendancePct >= 70 ? "pill-amber" : "pill-red"}`}>{s.attendancePct}%</span></td>
                <td className="py-3.5 tnum font-semibold">{s.average}</td>
                {canManage && <td className="px-5 py-3.5 text-right">
                  <button onClick={() => setLogin(s)} className="btn-ghost px-3 py-1.5 text-xs"><Icon name="permissions" className="w-3.5 h-3.5" /> Login</button>
                </td>}
              </tr>
            ))}
            {!list.length && <tr><td colSpan={canManage ? 6 : 5} className="py-10 text-center text-ink-muted">No students found.</td></tr>}
          </tbody>
        </table>
      </div>

      {login && <LoginModal student={login} onClose={() => setLogin(null)} />}
    </>
  );
}

function LoginModal({ student, onClose }) {
  const [email, setEmail] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [newPass, setNewPass] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  if (!loaded) {
    fetch(`/api/students/credential?studentId=${student._id}`).then((r) => r.json()).then((d) => { setEmail(d.email || ""); setLoaded(true); });
  }
  async function save(reset) {
    setBusy(true); setMsg(""); setNewPass("");
    const res = await fetch("/api/students/credential", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ studentId: student._id, email, reset }) });
    const d = await res.json(); setBusy(false);
    if (!res.ok) { setMsg(d.error || "Failed"); return; }
    if (d.password) setNewPass(d.password);
    setMsg("Saved");
  }
  return (
    <div className="fixed inset-0 z-[60] bg-black/45 grid place-items-center p-4" onClick={onClose}>
      <div className="card p-6 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display text-xl font-semibold">{student.name} — Login</h3>
          <button onClick={onClose} className="text-ink-muted hover:text-ink"><Icon name="close" className="w-5 h-5" /></button>
        </div>
        <div className="label mb-1">Username / Email</div>
        <input className="input mb-3" value={email} onChange={(e) => setEmail(e.target.value)} />
        {newPass && <div className="mb-3 p-3 rounded-lg bg-gold-tint">
          <div className="label text-gold-deep mb-1">New password</div>
          <code className="text-sm tracking-wider">{newPass}</code>
          <p className="text-[11px] text-ink-muted mt-1">Copy now — it won't be shown again.</p></div>}
        {msg && <p className="text-xs text-forest font-semibold mb-2">{msg}</p>}
        <div className="flex gap-2">
          <button className="btn-primary flex-1" disabled={busy} onClick={() => save(false)}>Save username</button>
          <button className="btn-dark flex-1" disabled={busy} onClick={() => save(true)}>Reset password</button>
        </div>
      </div>
    </div>
  );
}
