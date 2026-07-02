"use client";
import { useEffect, useState } from "react";

const today = () => new Date().toISOString().slice(0, 10);
const WD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function AttendanceClient({ role }) {
  if (["student", "parent"].includes(role)) return <SelfAttendance role={role} />;
  return <MarkAttendance role={role} />;
}

function SelfAttendance({ role }) {
  const [data, setData] = useState(null);
  useEffect(() => { fetch("/api/attendance").then((r) => r.json()).then(setData); }, []);
  if (!data) return <p className="text-ink-muted">Loading…</p>;
  const { summary, records } = data;
  if (!summary.total) return <div className="card p-6 text-ink-soft">No attendance has been recorded yet.</div>;
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 gap-4">
        <Stat color="forest" v={summary.pct + "%"} l="Attendance" />
        <Stat color="sky" v={summary.present} l="Days present" />
        <Stat color="coral" v={summary.absent} l="Days absent" />
      </div>
      <div className="card p-5">
        <h3 className="font-semibold mb-3">{role === "parent" ? "Recent attendance" : "My recent attendance"}</h3>
        <div className="space-y-1.5">
          {records.map((r) => (
            <div key={r._id} className="flex items-center justify-between bg-ivory rounded-xl px-4 py-2.5">
              <span className="text-sm font-medium">{new Date(r.date).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" })}</span>
              <span className={`pill ${r.present ? "pill-green" : "pill-red"}`}>{r.present ? "Present" : "Absent"}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Stat({ color, v, l }) {
  const t = { forest: ["bg-forest-tint", "text-forest"], sky: ["bg-sky-tint", "text-sky"], coral: ["bg-coral-tint", "text-coral"] }[color];
  return <div className="card p-5"><div className={`font-display text-[28px] font-semibold tnum ${t[1]}`}>{v}</div><div className="text-[13px] text-ink-muted font-medium mt-0.5">{l}</div></div>;
}

function MarkAttendance({ role }) {
  const [classes, setClasses] = useState([]);     // [{_id,name}]
  const [subjects, setSubjects] = useState([]);    // subjects taught in selected class
  const [allAssign, setAllAssign] = useState([]);  // teacher's assignments (for subject filter)
  const [classId, setClassId] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [date, setDate] = useState(today());
  const [students, setStudents] = useState([]);
  const [marks, setMarks] = useState({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [todays, setTodays] = useState([]);        // teacher's periods today

  // Load the classes this user may take attendance for
  useEffect(() => {
    if (role === "teacher") {
      fetch("/api/assignments?teacherId=me").then((r) => r.json()).then((d) => {
        const a = d.assignments || [];
        setAllAssign(a);
        const seen = {}; const cls = [];
        a.forEach((x) => { const id = String(x.classId?._id); if (id && !seen[id]) { seen[id] = 1; cls.push({ _id: id, name: x.classId.name }); } });
        setClasses(cls);
        if (cls.length) setClassId(cls[0]._id);
      });
      // today's scheduled periods (convenience)
      fetch("/api/timetable?teacherId=me").then((r) => r.json()).then((d) => {
        const wd = WD[new Date().getDay()];
        setTodays((d.periods || []).filter((p) => p.day === wd));
      });
    } else {
      fetch("/api/classes").then((r) => r.json()).then((d) => {
        setClasses(d.classes || []);
        if (d.classes?.length) setClassId(d.classes[0]._id);
      });
    }
  }, [role]);

  // subjects available for the selected class
  useEffect(() => {
    setSubjectId("");
    if (!classId) { setSubjects([]); return; }
    if (role === "teacher") {
      setSubjects(allAssign.filter((a) => String(a.classId?._id) === String(classId)).map((a) => ({ _id: a.subjectId?._id, name: a.subjectId?.name })));
    } else {
      fetch(`/api/assignments?classId=${classId}`).then((r) => r.json()).then((d) =>
        setSubjects((d.assignments || []).map((a) => ({ _id: a.subjectId?._id, name: a.subjectId?.name }))));
    }
  }, [classId, allAssign, role]);

  // load roster + existing marks
  useEffect(() => {
    if (!classId) return;
    setLoading(true); setMsg("");
    fetch(`/api/attendance?classId=${classId}&date=${date}`).then((r) => r.json()).then((d) => {
      setStudents(d.students || []);
      const m = {};
      (d.students || []).forEach((s) => { m[s._id] = d.marks?.[s._id] ?? true; });
      setMarks(m);
      setLoading(false);
    });
  }, [classId, date]);

  const present = Object.values(marks).filter(Boolean).length;

  async function save() {
    setSaving(true); setMsg("");
    const records = students.map((s) => ({ studentId: s._id, present: !!marks[s._id] }));
    const res = await fetch("/api/attendance", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ classId, subjectId: subjectId || null, date, records }),
    });
    setSaving(false);
    setMsg(res.ok ? "✓ Attendance saved" : "Could not save");
  }

  if (!classes.length) {
    return <div className="card p-6 text-ink-soft">
      {role === "teacher" ? "You aren't assigned to any class yet. Ask your school admin to assign you a subject in a class." : "No classes yet — create classes first."}
    </div>;
  }

  return (
    <div className="space-y-4">
      {role === "teacher" && todays.length > 0 && (
        <div className="card p-4">
          <p className="text-xs font-bold uppercase tracking-wide text-ink-muted mb-2">Your classes today ({WD[new Date().getDay()]})</p>
          <div className="flex gap-2 flex-wrap">
            {todays.map((p) => (
              <button key={p._id} onClick={() => setClassId(String(p.classId?._id))}
                className="pill pill-sky">P{p.periodNo} · {p.classId?.name} · {p.subjectId?.name}</button>
            ))}
          </div>
        </div>
      )}

      <div className="card p-4 flex items-end gap-3 flex-wrap">
        <div><label className="text-xs font-bold text-ink-muted block mb-1">Class</label>
          <select className="input w-auto" value={classId} onChange={(e) => setClassId(e.target.value)}>
            {classes.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select></div>
        <div><label className="text-xs font-bold text-ink-muted block mb-1">Subject (optional)</label>
          <select className="input w-auto" value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
            <option value="">— period —</option>
            {subjects.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
          </select></div>
        <div><label className="text-xs font-bold text-ink-muted block mb-1">Date</label>
          <input className="input w-auto" type="date" value={date} max={today()} onChange={(e) => setDate(e.target.value)} /></div>
        <div className="ml-auto flex items-center gap-3">
          <span className="text-sm font-semibold text-ink-muted">{present}/{students.length} present</span>
          <button className="btn-primary" disabled={saving || !students.length} onClick={save}>{saving ? "Saving…" : "Save"}</button>
        </div>
      </div>

      {msg && <p className={`pill ${msg.startsWith("✓") ? "pill-green" : "pill-red"}`}>{msg}</p>}

      <div className="card p-5">
        {loading ? <p className="text-ink-muted">Loading roster…</p> : (
          <>
            <div className="flex justify-end gap-2 mb-3">
              <button className="btn-ghost text-xs py-1.5" onClick={() => setMarks(Object.fromEntries(students.map((s) => [s._id, true])))}>All present</button>
              <button className="btn-ghost text-xs py-1.5" onClick={() => setMarks(Object.fromEntries(students.map((s) => [s._id, false])))}>All absent</button>
            </div>
            <div className="space-y-1.5">
              {students.map((s) => {
                const p = marks[s._id];
                return (
                  <div key={s._id} className="flex items-center justify-between bg-ivory rounded-xl px-4 py-2.5">
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 rounded-lg bg-sky-tint text-sky grid place-items-center text-xs font-extrabold">{s.roll || "•"}</span>
                      <b className="text-sm">{s.name}</b>
                    </div>
                    <div className="flex gap-1.5">
                      <button onClick={() => setMarks({ ...marks, [s._id]: true })}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold ${p ? "bg-forest text-white" : "bg-white text-ink-muted border border-line"}`}>Present</button>
                      <button onClick={() => setMarks({ ...marks, [s._id]: false })}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold ${!p ? "bg-coral text-white" : "bg-white text-ink-muted border border-line"}`}>Absent</button>
                    </div>
                  </div>
                );
              })}
              {!students.length && <p className="text-ink-muted py-6 text-center">No students enrolled in this class yet.</p>}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
