"use client";
import { useEffect, useState } from "react";

export default function ClassesClient() {
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openId, setOpenId] = useState(null);

  // create-class form
  const [nc, setNc] = useState({ grade: "", section: "" });

  async function loadAll() {
    const [c, t, s, a] = await Promise.all([
      fetch("/api/classes").then((r) => r.json()),
      fetch("/api/users?role=teacher").then((r) => r.json()),
      fetch("/api/subjects").then((r) => r.json()),
      fetch("/api/assignments").then((r) => r.json()),
    ]);
    setClasses(c.classes || []); setTeachers(t.users || []);
    setSubjects(s.subjects || []); setAssignments(a.assignments || []);
    setLoading(false);
  }
  useEffect(() => { loadAll(); }, []);

  async function createClass() {
    if (!nc.grade) return;
    await fetch("/api/classes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(nc) });
    setNc({ grade: "", section: "" }); loadAll();
  }
  async function setClassTeacher(classId, classTeacherId) {
    await fetch("/api/classes", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ classId, classTeacherId }) });
    loadAll();
  }
  async function delClass(id) {
    if (!confirm("Delete this class?")) return;
    await fetch(`/api/classes?id=${id}`, { method: "DELETE" }); loadAll();
  }
  async function addAssignment(classId, subjectId, teacherId) {
    const res = await fetch("/api/assignments", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ classId, subjectId, teacherId }) });
    if (!res.ok) { const d = await res.json(); alert(d.error || "Failed"); return; }
    loadAll();
  }
  async function delAssignment(id) {
    await fetch(`/api/assignments?id=${id}`, { method: "DELETE" }); loadAll();
  }

  if (loading) return <p className="text-ink-muted">Loading…</p>;

  return (
    <div className="space-y-4">
      {/* create */}
      <div className="card p-4 flex items-end gap-3 flex-wrap">
        <div><label className="text-xs font-bold text-ink-muted block mb-1">Grade</label>
          <input className="input w-24" placeholder="10" value={nc.grade} onChange={(e) => setNc({ ...nc, grade: e.target.value })} /></div>
        <div><label className="text-xs font-bold text-ink-muted block mb-1">Section</label>
          <input className="input w-24" placeholder="A" value={nc.section} onChange={(e) => setNc({ ...nc, section: e.target.value })} /></div>
        <button className="btn-primary" onClick={createClass}>Add Class</button>
        {!subjects.length && <span className="pill pill-amber ml-auto">Tip: add subjects first →</span>}
      </div>

      {classes.map((c) => {
        const rows = assignments.filter((a) => String(a.classId?._id) === String(c._id));
        const open = openId === c._id;
        return (
          <div key={c._id} className="card p-5">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <span className="w-11 h-11 rounded-xl bg-forest text-white grid place-items-center font-display font-bold">{c.name}</span>
                <div><b>Class {c.name}</b>
                  <div className="text-xs text-ink-muted">{c.students} students · {rows.length} subjects</div></div>
              </div>
              <div className="flex items-center gap-2">
                <select className="input w-auto py-1.5 text-sm" value={c.classTeacherId || ""} onChange={(e) => setClassTeacher(c._id, e.target.value)}>
                  <option value="">Class teacher…</option>
                  {teachers.map((t) => <option key={t._id} value={t._id}>{t.name}</option>)}
                </select>
                <button className="btn-ghost text-sm" onClick={() => setOpenId(open ? null : c._id)}>{open ? "Close" : "Subjects & teachers"}</button>
                <button className="text-coral text-xs font-bold" onClick={() => delClass(c._id)}>Delete</button>
              </div>
            </div>

            {open && (
              <div className="mt-4 border-t border-line/60 pt-4">
                <table className="w-full text-sm mb-3">
                  <thead><tr className="text-[11px] uppercase tracking-wide text-ink-muted">
                    <th className="text-left pb-2 font-bold">Subject</th><th className="text-left pb-2 font-bold">Assigned teacher</th><th></th>
                  </tr></thead>
                  <tbody>
                    {rows.map((a) => (
                      <tr key={a._id} className="border-t border-line/50">
                        <td className="py-2 font-semibold">{a.subjectId?.name}</td>
                        <td className="py-2 text-ink-soft">{a.teacherId?.name}</td>
                        <td className="py-2 text-right"><button onClick={() => delAssignment(a._id)} className="text-coral text-xs font-bold">Remove</button></td>
                      </tr>
                    ))}
                    {!rows.length && <tr><td colSpan={3} className="py-3 text-ink-muted">No subjects mapped yet.</td></tr>}
                  </tbody>
                </table>
                <AssignRow subjects={subjects} teachers={teachers} taken={rows.map((r) => String(r.subjectId?._id))} onAdd={(sub, tea) => addAssignment(c._id, sub, tea)} />
              </div>
            )}
          </div>
        );
      })}
      {!classes.length && <div className="card p-6 text-ink-muted">No classes yet. Add your first class above.</div>}
    </div>
  );
}

function AssignRow({ subjects, teachers, taken, onAdd }) {
  const [sub, setSub] = useState("");
  const [tea, setTea] = useState("");
  const free = subjects.filter((s) => !taken.includes(String(s._id)));
  return (
    <div className="flex items-end gap-2 flex-wrap bg-ivory rounded-xl p-3">
      <select className="input w-auto py-1.5 text-sm" value={sub} onChange={(e) => setSub(e.target.value)}>
        <option value="">Subject…</option>
        {free.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
      </select>
      <select className="input w-auto py-1.5 text-sm" value={tea} onChange={(e) => setTea(e.target.value)}>
        <option value="">Teacher…</option>
        {teachers.map((t) => <option key={t._id} value={t._id}>{t.name}</option>)}
      </select>
      <button className="btn-primary text-sm py-1.5" disabled={!sub || !tea} onClick={() => { onAdd(sub, tea); setSub(""); setTea(""); }}>Assign</button>
    </div>
  );
}
