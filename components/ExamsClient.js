"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Icon from "@/components/Icon";

export default function ExamsClient({ role, linkedStudentId, studentName }) {
  const [exams, setExams] = useState([]);
  useEffect(() => { fetch("/api/exams").then((r) => r.json()).then((d) => setExams(d.exams || [])); }, []);
  if (role === "school_admin") return <AdminExams exams={exams} setExams={setExams} />;
  if (role === "teacher") return <TeacherMarks exams={exams} />;
  return <StudentResults exams={exams} studentId={linkedStudentId} />;
}

/* ---- Admin: schedule exams (class drives subject list) ---- */
function AdminExams({ exams, setExams }) {
  const [classes, setClasses] = useState([]);
  const [classSubjects, setClassSubjects] = useState([]);
  const [v, setV] = useState({ title: "", classId: "", date: "" });
  const [chosen, setChosen] = useState([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => { fetch("/api/classes").then((r) => r.json()).then((d) => setClasses(d.classes || [])); }, []);
  useEffect(() => {
    setChosen([]); setClassSubjects([]);
    if (!v.classId) return;
    fetch(`/api/assignments?classId=${v.classId}`).then((r) => r.json()).then((d) => {
      const names = [...new Set((d.assignments || []).map((a) => a.subjectId?.name).filter(Boolean))];
      setClassSubjects(names);
    });
  }, [v.classId]);

  async function create() {
    setBusy(true);
    const cls = classes.find((c) => c._id === v.classId);
    const res = await fetch("/api/exams", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: v.title, classId: v.classId, className: cls?.name || "", date: v.date, subjects: chosen }),
    });
    const data = await res.json(); setBusy(false);
    if (res.ok) { setExams([data.exam, ...exams]); setV({ title: "", classId: "", date: "" }); setChosen([]); }
  }

  return (
    <div className="grid lg:grid-cols-[1fr_1.4fr] gap-4">
      <div className="card p-5 h-fit">
        <h3 className="font-semibold mb-4">Schedule an exam</h3>
        <div className="space-y-3">
          <div><div className="label mb-1">Exam title</div><input className="input" placeholder="Half-Yearly 2025" value={v.title} onChange={(e) => setV({ ...v, title: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><div className="label mb-1">Class</div>
              <select className="input" value={v.classId} onChange={(e) => setV({ ...v, classId: e.target.value })}>
                <option value="">Select…</option>
                {classes.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select></div>
            <div><div className="label mb-1">Date</div><input className="input" type="date" value={v.date} onChange={(e) => setV({ ...v, date: e.target.value })} /></div>
          </div>
          <div>
            <div className="label mb-1.5">Subjects {v.classId && `(from ${classes.find((c) => c._id === v.classId)?.name})`}</div>
            {!v.classId ? <p className="text-xs text-ink-muted">Choose a class to see its subjects.</p> :
              !classSubjects.length ? <p className="text-xs text-ink-muted">No subjects assigned to this class yet.</p> : (
              <div className="flex flex-wrap gap-2">
                {classSubjects.map((s) => {
                  const on = chosen.includes(s);
                  return <button key={s} onClick={() => setChosen(on ? chosen.filter((x) => x !== s) : [...chosen, s])}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${on ? "bg-forest text-white border-forest" : "bg-ivory border-line text-ink-soft"}`}>{s}</button>;
                })}
              </div>
            )}
          </div>
          <button className="btn-primary w-full" disabled={busy || !v.title || !v.classId || !chosen.length} onClick={create}>{busy ? "Saving…" : "Create exam"}</button>
        </div>
      </div>

      <div className="card p-5">
        <h3 className="font-semibold mb-3">Scheduled exams</h3>
        {exams.map((e) => (
          <div key={e._id} className="flex items-center gap-3 py-3 border-b border-line/60 last:border-0">
            <span className="w-10 h-10 rounded-xl bg-gold-tint text-gold-deep grid place-items-center"><Icon name="exams" className="w-5 h-5" /></span>
            <div className="flex-1"><b className="text-sm block">{e.title}</b>
              <span className="text-xs text-ink-muted">Class {e.className || "—"} · {e.subjects.join(", ")}</span></div>
            <span className="text-xs text-ink-muted">{e.date ? new Date(e.date).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : ""}</span>
          </div>
        ))}
        {!exams.length && <p className="text-ink-muted text-sm py-4">No exams scheduled yet.</p>}
      </div>
    </div>
  );
}

/* ---- Teacher: enter marks for own subjects only ---- */
function TeacherMarks({ exams }) {
  const [examId, setExamId] = useState("");
  const [students, setStudents] = useState([]);
  const [mySubjects, setMySubjects] = useState({});  // classId -> [subjectName]
  const [cols, setCols] = useState([]);
  const [grid, setGrid] = useState({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const exam = exams.find((e) => e._id === examId);

  useEffect(() => {
    fetch("/api/assignments?teacherId=me").then((r) => r.json()).then((d) => {
      const map = {};
      (d.assignments || []).forEach((a) => { const c = String(a.classId?._id); (map[c] ||= []).push(a.subjectId?.name); });
      setMySubjects(map);
    });
  }, []);

  useEffect(() => {
    if (!examId || !exam) return;
    setSaved(false);
    const mine = mySubjects[String(exam.classId)] || [];
    const columns = (exam.subjects || []).filter((s) => mine.includes(s));
    setCols(columns);
    Promise.all([
      fetch(`/api/students?classId=${exam.classId}`).then((r) => r.json()),
      fetch(`/api/marks?examId=${examId}`).then((r) => r.json()),
    ]).then(([s, m]) => {
      const studs = s.students || [];
      setStudents(studs);
      const g = {};
      studs.forEach((st) => {
        g[st._id] = {};
        const ex = (m.marks || []).find((x) => String(x.studentId) === String(st._id));
        columns.forEach((sub) => { const sc = ex?.scores?.find((y) => y.subject === sub); g[st._id][sub] = sc ? sc.marks : ""; });
      });
      setGrid(g);
    });
  }, [examId, mySubjects]);

  async function save() {
    setSaving(true);
    for (const st of students) {
      const scores = cols.map((sub) => ({ subject: sub, marks: Number(grid[st._id]?.[sub]) || 0 }));
      await fetch("/api/marks", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ examId, studentId: st._id, scores }) });
    }
    setSaving(false); setSaved(true);
  }

  return (
    <div className="space-y-4">
      <div className="card p-4 flex items-center gap-3 flex-wrap">
        <span className="font-semibold text-sm">Exam:</span>
        <select className="input w-auto" value={examId} onChange={(e) => setExamId(e.target.value)}>
          <option value="">Select…</option>
          {exams.map((e) => <option key={e._id} value={e._id}>{e.title} ({e.className})</option>)}
        </select>
        {examId && <button className="btn-primary ml-auto" disabled={saving || !cols.length} onClick={save}>{saving ? "Saving…" : saved ? "Saved" : "Save marks"}</button>}
      </div>

      {examId && !cols.length && <div className="card p-6 text-ink-soft">You don't teach any of this exam's subjects in {exam?.className}.</div>}

      {examId && cols.length > 0 && (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-[11px] uppercase tracking-wider text-ink-muted border-b border-line">
              <th className="text-left px-5 py-3.5 font-bold">Student</th>
              {cols.map((s) => <th key={s} className="text-left py-3.5 font-bold">{s}</th>)}
            </tr></thead>
            <tbody>
              {students.map((st) => (
                <tr key={st._id} className="border-b border-line/60 last:border-0">
                  <td className="px-5 py-2.5 font-semibold">{st.name}</td>
                  {cols.map((sub) => (
                    <td key={sub} className="py-2.5 pr-3">
                      <input className="input w-20 py-1.5" type="number" max={100} value={grid[st._id]?.[sub] ?? ""}
                        onChange={(e) => setGrid({ ...grid, [st._id]: { ...grid[st._id], [sub]: e.target.value } })} />
                    </td>
                  ))}
                </tr>
              ))}
              {!students.length && <tr><td colSpan={9} className="py-6 text-center text-ink-muted">No students in this class.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ---- Student / Parent: results ---- */
function StudentResults({ exams, studentId }) {
  const [marks, setMarks] = useState([]);
  useEffect(() => { if (studentId) fetch(`/api/marks?studentId=${studentId}`).then((r) => r.json()).then((d) => setMarks(d.marks || [])); }, [studentId]);
  if (!studentId) return <div className="card p-6 text-ink-muted">This account isn't linked to a student record yet.</div>;

  return (
    <div className="space-y-4">
      {exams.map((e) => {
        const m = marks.find((x) => String(x.examId) === String(e._id));
        const total = m ? m.scores.reduce((a, s) => a + s.marks, 0) : null;
        const max = m ? m.scores.length * 100 : null;
        return (
          <div key={e._id} className="card p-5">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div><h3 className="font-semibold">{e.title}</h3><span className="text-xs text-ink-muted">Class {e.className}</span></div>
              {m ? <Link href={`/dashboard/reportcard?student=${studentId}&exam=${e._id}`} className="btn-ghost"><Icon name="download" className="w-4 h-4" /> Report Card</Link>
                 : <span className="pill pill-gray">Results pending</span>}
            </div>
            {m && (
              <div className="grid sm:grid-cols-2 gap-2 mt-4">
                {m.scores.map((s) => (
                  <div key={s.subject} className="flex items-center justify-between bg-ivory rounded-lg px-3 py-2">
                    <span className="text-sm font-semibold">{s.subject}</span>
                    <span className={`pill ${s.marks >= 90 ? "pill-green" : s.marks >= 70 ? "pill-sky" : s.marks >= 40 ? "pill-amber" : "pill-red"}`}>{s.marks}/100</span>
                  </div>
                ))}
                <div className="flex items-center justify-between bg-forest-tint rounded-lg px-3 py-2 sm:col-span-2">
                  <span className="text-sm font-bold text-forest">Total</span>
                  <span className="font-bold text-forest tnum">{total}/{max} ({Math.round(total / max * 100)}%)</span>
                </div>
              </div>
            )}
          </div>
        );
      })}
      {!exams.length && <div className="card p-6 text-ink-muted">No exams yet.</div>}
    </div>
  );
}
