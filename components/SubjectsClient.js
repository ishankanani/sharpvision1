"use client";
import { useEffect, useState } from "react";

export default function SubjectsClient() {
  const [subjects, setSubjects] = useState(null);
  const [v, setV] = useState({ name: "", code: "" });

  async function load() {
    const d = await fetch("/api/subjects").then((r) => r.json());
    setSubjects(d.subjects || []);
  }
  useEffect(() => { load(); }, []);

  async function add() {
    if (!v.name) return;
    await fetch("/api/subjects", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(v) });
    setV({ name: "", code: "" }); load();
  }
  async function del(id) { await fetch(`/api/subjects?id=${id}`, { method: "DELETE" }); load(); }

  if (subjects === null) return <p className="text-ink-muted">Loading…</p>;

  return (
    <div className="space-y-4">
      <div className="card p-4 flex items-end gap-3 flex-wrap">
        <div><label className="text-xs font-bold text-ink-muted block mb-1">Subject name</label>
          <input className="input w-56" placeholder="Mathematics" value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} /></div>
        <div><label className="text-xs font-bold text-ink-muted block mb-1">Code</label>
          <input className="input w-28" placeholder="MATH" value={v.code} onChange={(e) => setV({ ...v, code: e.target.value })} /></div>
        <button className="btn-primary" onClick={add}>Add Subject</button>
      </div>
      <div className="card p-5">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {subjects.map((s) => (
            <div key={s._id} className="flex items-center justify-between bg-ivory rounded-xl px-4 py-3">
              <div><b className="text-sm">{s.name}</b>{s.code && <span className="text-xs text-ink-muted ml-2">{s.code}</span>}</div>
              <button onClick={() => del(s._id)} className="text-coral text-xs font-bold">Delete</button>
            </div>
          ))}
          {!subjects.length && <p className="text-ink-muted col-span-full py-4">No subjects yet.</p>}
        </div>
      </div>
    </div>
  );
}
