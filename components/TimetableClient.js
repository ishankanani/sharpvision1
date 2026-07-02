"use client";
import { useEffect, useState } from "react";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const PERIODS = [
  { no: 1, time: "09:00–09:45" }, { no: 2, time: "09:45–10:30" }, { no: 3, time: "10:45–11:30" },
  { no: 4, time: "11:30–12:15" }, { no: 5, time: "13:00–13:45" }, { no: 6, time: "13:45–14:30" },
];
const key = (d, p) => `${d}-${p}`;

export default function TimetableClient({ role, classId }) {
  if (role === "school_admin") return <AdminTimetable />;
  return <ReadTimetable role={role} classId={classId} />;
}

/* ---------- Admin: editable ---------- */
function AdminTimetable() {
  const [classes, setClasses] = useState([]);
  const [sel, setSel] = useState("");
  const [options, setOptions] = useState([]);     // [{label, subjectId, teacherId}]
  const [grid, setGrid] = useState({});           // key -> {subjectId, teacherId}
  const [savingCell, setSavingCell] = useState("");

  useEffect(() => {
    fetch("/api/classes").then((r) => r.json()).then((d) => {
      setClasses(d.classes || []);
      if (d.classes?.length) setSel(d.classes[0]._id);
    });
  }, []);

  useEffect(() => {
    if (!sel) return;
    Promise.all([
      fetch(`/api/assignments?classId=${sel}`).then((r) => r.json()),
      fetch(`/api/timetable?classId=${sel}`).then((r) => r.json()),
    ]).then(([a, t]) => {
      setOptions((a.assignments || []).map((x) => ({
        label: `${x.subjectId?.name} · ${x.teacherId?.name}`,
        subjectId: x.subjectId?._id, teacherId: x.teacherId?._id,
      })));
      const g = {};
      (t.periods || []).forEach((p) => { g[key(p.day, p.periodNo)] = { subjectId: String(p.subjectId?._id || ""), teacherId: String(p.teacherId?._id || "") }; });
      setGrid(g);
    });
  }, [sel]);

  async function setCell(day, periodNo, optIndex) {
    const k = key(day, periodNo);
    setSavingCell(k);
    const opt = optIndex === "" ? null : options[Number(optIndex)];
    const period = PERIODS.find((p) => p.no === periodNo);
    await fetch("/api/timetable", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ classId: sel, day, periodNo, startTime: period.time.split("–")[0], endTime: period.time.split("–")[1], subjectId: opt?.subjectId || null, teacherId: opt?.teacherId || null }),
    });
    setGrid({ ...grid, [k]: opt ? { subjectId: opt.subjectId, teacherId: opt.teacherId } : {} });
    setSavingCell("");
  }

  return (
    <div className="space-y-4">
      <div className="card p-4 flex items-center gap-3 flex-wrap">
        <span className="font-semibold text-sm">Class:</span>
        <select className="input w-auto" value={sel} onChange={(e) => setSel(e.target.value)}>
          {classes.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
        {!options.length && sel && <span className="pill pill-amber ml-auto">Assign subjects to this class first (Classes page)</span>}
      </div>

      {sel && (
        <div className="card p-5 overflow-x-auto">
          <table className="w-full text-sm min-w-[760px]">
            <thead><tr className="text-[11px] uppercase tracking-wide text-ink-muted">
              <th className="text-left pb-3 font-bold">Period</th>
              {DAYS.map((d) => <th key={d} className="text-left pb-3 font-bold">{d}</th>)}
            </tr></thead>
            <tbody>
              {PERIODS.map((p) => (
                <tr key={p.no} className="border-t border-line/60">
                  <td className="py-2 pr-3"><b>P{p.no}</b><div className="text-[10px] text-ink-muted">{p.time}</div></td>
                  {DAYS.map((d) => {
                    const cur = grid[key(d, p.no)];
                    const idx = cur?.subjectId ? options.findIndex((o) => String(o.subjectId) === String(cur.subjectId)) : "";
                    return (
                      <td key={d} className="py-1.5 pr-2">
                        <select className="input py-1.5 text-xs min-w-[120px]" value={idx === -1 ? "" : idx}
                          disabled={savingCell === key(d, p.no)} onChange={(e) => setCell(d, p.no, e.target.value)}>
                          <option value="">— free —</option>
                          {options.map((o, i) => <option key={i} value={i}>{o.label}</option>)}
                        </select>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ---------- Teacher / Student: read-only ---------- */
function ReadTimetable({ role, classId }) {
  const [periods, setPeriods] = useState(null);
  const [day, setDay] = useState("");

  useEffect(() => {
    const q = role === "teacher" ? "teacherId=me" : `classId=${classId || ""}`;
    fetch(`/api/timetable?${q}`).then((r) => r.json()).then((d) => setPeriods(d.periods || []));
  }, [role, classId]);

  if (role !== "teacher" && !classId) return <div className="card p-6 text-ink-muted">No class is linked to this account yet.</div>;
  if (periods === null) return <p className="text-ink-muted">Loading…</p>;

  const filtered = day ? periods.filter((p) => p.day === day) : periods;
  const byKey = {};
  filtered.forEach((p) => { byKey[key(p.day, p.periodNo)] = p; });
  const days = day ? [day] : DAYS;

  return (
    <div className="space-y-4">
      <div className="card p-4 flex items-center gap-3 flex-wrap">
        <span className="font-semibold text-sm">Filter day:</span>
        <select className="input w-auto" value={day} onChange={(e) => setDay(e.target.value)}>
          <option value="">All days</option>
          {DAYS.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
      </div>
      <div className="card p-5 overflow-x-auto">
        <table className="w-full text-sm min-w-[700px]">
          <thead><tr className="text-[11px] uppercase tracking-wide text-ink-muted">
            <th className="text-left pb-3 font-bold">Period</th>
            {days.map((d) => <th key={d} className="text-left pb-3 font-bold">{d}</th>)}
          </tr></thead>
          <tbody>
            {PERIODS.map((p) => (
              <tr key={p.no} className="border-t border-line/60">
                <td className="py-2.5 pr-3"><b>P{p.no}</b><div className="text-[10px] text-ink-muted">{p.time}</div></td>
                {days.map((d) => {
                  const cell = byKey[key(d, p.no)];
                  return (
                    <td key={d} className="py-2.5 pr-3">
                      {cell ? (
                        <div className="bg-forest-tint rounded-lg px-2.5 py-1.5">
                          <b className="text-xs text-forest block">{cell.subjectId?.name || "—"}</b>
                          <span className="text-[10px] text-forest-2/80">{role === "teacher" ? cell.classId?.name : cell.teacherId?.name}</span>
                        </div>
                      ) : <span className="text-ink-muted/50 text-xs">—</span>}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
