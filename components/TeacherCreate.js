"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Icon from "@/components/Icon";
import CredsModal from "@/components/CredsModal";

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 14);
const genPass = () => "sv" + Math.floor(100000 + Math.random() * 900000);

export default function TeacherCreate() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState(genPass());
  const [rows, setRows] = useState([{ classId: "", subjectId: "" }]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [creds, setCreds] = useState(null);

  function load() {
    fetch("/api/classes").then((r) => r.json()).then((d) => setClasses(d.classes || []));
    fetch("/api/subjects").then((r) => r.json()).then((d) => setSubjects(d.subjects || []));
  }
  function start() { setName(""); setEmail(""); setPass(genPass()); setRows([{ classId: "", subjectId: "" }]); setErr(""); load(); setOpen(true); }
  function onName(v) { setName(v); setEmail(`${slug(v)}@teacher.sharpvisions.in`); }

  async function save() {
    setBusy(true); setErr("");
    try {
      const res = await fetch("/api/users", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, email, password: pass, role: "teacher" }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      const teacherId = data.user.id;
      for (const r of rows.filter((x) => x.classId && x.subjectId)) {
        await fetch("/api/assignments", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...r, teacherId }) });
      }
      setOpen(false);
      setCreds({ email, password: pass });
      router.refresh();
    } catch (e) { setErr(e.message); }
    finally { setBusy(false); }
  }

  return (
    <>
      <button className="btn-primary" onClick={start}><Icon name="plus" className="w-4 h-4" /> Add Teacher</button>
      {open && (
        <div className="fixed inset-0 z-50 bg-black/45 grid place-items-center p-4" onClick={() => setOpen(false)}>
          <div className="card p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-xl font-semibold">Add Teacher</h3>
              <button onClick={() => setOpen(false)} className="text-ink-muted hover:text-ink"><Icon name="close" className="w-5 h-5" /></button>
            </div>
            <div className="space-y-3">
              <div><div className="label mb-1">Full name</div><input className="input" value={name} onChange={(e) => onName(e.target.value)} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><div className="label mb-1">Login email</div><input className="input" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
                <div><div className="label mb-1">Password</div><input className="input" value={pass} onChange={(e) => setPass(e.target.value)} /></div>
              </div>

              <div>
                <div className="label mb-1.5">Teaches (subject in class)</div>
                <div className="space-y-2">
                  {rows.map((r, i) => (
                    <div key={i} className="flex gap-2">
                      <select className="input" value={r.classId} onChange={(e) => setRows(rows.map((x, j) => j === i ? { ...x, classId: e.target.value } : x))}>
                        <option value="">Class…</option>
                        {classes.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                      </select>
                      <select className="input" value={r.subjectId} onChange={(e) => setRows(rows.map((x, j) => j === i ? { ...x, subjectId: e.target.value } : x))}>
                        <option value="">Subject…</option>
                        {subjects.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
                      </select>
                      {rows.length > 1 && <button onClick={() => setRows(rows.filter((_, j) => j !== i))} className="text-coral px-2"><Icon name="trash" className="w-4 h-4" /></button>}
                    </div>
                  ))}
                </div>
                <button onClick={() => setRows([...rows, { classId: "", subjectId: "" }])} className="text-forest text-xs font-semibold mt-2 flex items-center gap-1"><Icon name="plus" className="w-3.5 h-3.5" /> Add another subject</button>
                {(!classes.length || !subjects.length) && <p className="text-[11px] text-ink-muted mt-1">Create classes and subjects first to assign them here.</p>}
              </div>

              {err && <p className="pill pill-red w-full justify-center py-2">{err}</p>}
              <button className="btn-primary w-full" disabled={busy || !name} onClick={save}>{busy ? "Creating…" : "Create teacher"}</button>
            </div>
          </div>
        </div>
      )}
      {creds && <CredsModal title="Teacher login created" email={creds.email} password={creds.password} onClose={() => setCreds(null)} />}
    </>
  );
}
