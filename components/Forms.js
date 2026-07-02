"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import CredsModal from "@/components/CredsModal";

function useSubmit() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  async function post(url, body, method = "POST") {
    setBusy(true); setErr("");
    try {
      const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      setOpen(false); router.refresh();
      return true;
    } catch (e) { setErr(e.message); return false; }
    finally { setBusy(false); }
  }
  return { router, open, setOpen, busy, setBusy, err, setErr, post };
}

export function AddSchoolForm({ plans = [] }) {
  const f = useSubmit();
  const [v, setV] = useState({ name: "", city: "", planId: plans[0]?._id ?? "", status: "trial" });
  const [creds, setCreds] = useState(null);
  async function save() {
    f.setBusy(true); f.setErr("");
    try {
      const res = await fetch("/api/schools", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(v) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      f.setOpen(false); setV({ ...v, name: "", city: "" });
      if (data.credentials) setCreds(data.credentials);
      f.router.refresh();
    } catch (e) { f.setErr(e.message); }
    finally { f.setBusy(false); }
  }
  return (
    <>
      <button className="btn-primary" onClick={() => f.setOpen(true)}>Add School</button>
      {f.open && (
        <Modal title="Add School" onClose={() => f.setOpen(false)}>
          <Field label="School name"><input className="input" value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} /></Field>
          <Field label="City"><input className="input" value={v.city} onChange={(e) => setV({ ...v, city: e.target.value })} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Plan"><select className="input" value={v.planId} onChange={(e) => setV({ ...v, planId: e.target.value })}>
              <option value="">No plan</option>
              {plans.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}</select></Field>
            <Field label="Status"><select className="input" value={v.status} onChange={(e) => setV({ ...v, status: e.target.value })}>
              <option value="trial">Trial</option><option value="active">Active</option><option value="expired">Expired</option></select></Field>
          </div>
          <p className="text-xs text-ink-muted">An admin login for this school is created automatically and shown after saving.</p>
          {f.err && <p className="pill pill-red w-full justify-center py-2">{f.err}</p>}
          <button className="btn-primary w-full" disabled={f.busy} onClick={save}>{f.busy ? "Saving…" : "Save school"}</button>
        </Modal>
      )}
      {creds && <CredsModal title="School admin login created" email={creds.email} password={creds.password} note="Give these to the school. They sign in at the login page; the password is shown only once." onClose={() => setCreds(null)} />}
    </>
  );
}

export function AddStudentForm({ schools = [], classes = [], lockedSchoolId }) {
  const f = useSubmit();
  const [v, setV] = useState({ name: "", className: "", classId: "", roll: "", average: 0, schoolId: lockedSchoolId || (schools[0]?._id ?? "") });
  const [creds, setCreds] = useState(null);
  function pickClass(id) {
    const c = classes.find((x) => x._id === id);
    setV({ ...v, classId: id, className: c ? c.name : "" });
  }
  async function save() {
    f.setBusy(true); f.setErr("");
    try {
      const res = await fetch("/api/students", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(v) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      f.setOpen(false);
      setV({ ...v, name: "", roll: "" });
      if (data.credentials) setCreds(data.credentials);
      f.router.refresh();
    } catch (e) { f.setErr(e.message); }
    finally { f.setBusy(false); }
  }
  return (
    <>
      <button className="btn-primary" onClick={() => f.setOpen(true)}>Add Student</button>
      {f.open && (
        <Modal title="Add Student" onClose={() => f.setOpen(false)}>
          {!lockedSchoolId && schools.length > 0 && (
            <Field label="School"><select className="input" value={v.schoolId} onChange={(e) => setV({ ...v, schoolId: e.target.value })}>
              {schools.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}</select></Field>
          )}
          <Field label="Full name"><input className="input" value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Class">
              {classes.length ? (
                <select className="input" value={v.classId} onChange={(e) => pickClass(e.target.value)}>
                  <option value="">— select —</option>
                  {classes.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
              ) : (
                <input className="input" placeholder="10-A" value={v.className} onChange={(e) => setV({ ...v, className: e.target.value })} />
              )}
            </Field>
            <Field label="Roll no."><input className="input" value={v.roll} onChange={(e) => setV({ ...v, roll: e.target.value })} /></Field>
          </div>
          <Field label="Average (%)"><input className="input" type="number" value={v.average} onChange={(e) => setV({ ...v, average: Number(e.target.value) })} /></Field>
          <p className="text-xs text-ink-muted">A student login is created automatically and shown after saving.</p>
          {f.err && <p className="pill pill-red w-full justify-center py-2">{f.err}</p>}
          <button className="btn-primary w-full" disabled={f.busy} onClick={save}>{f.busy ? "Saving…" : "Save student"}</button>
        </Modal>
      )}
      {creds && <CredsModal title="Student login created" email={creds.email} password={creds.password} onClose={() => setCreds(null)} />}
    </>
  );
}

export function AddAnnouncementForm() {
  const f = useSubmit();
  const [v, setV] = useState({ title: "", body: "", emoji: "" });
    return (
    <>
      <button className="btn-primary text-sm" onClick={() => f.setOpen(true)}>✏ New Announcement</button>
      {f.open && (
        <Modal title="New Announcement" onClose={() => f.setOpen(false)}>
          <Field label="Title"><input className="input" value={v.title} onChange={(e) => setV({ ...v, title: e.target.value })} /></Field>
          <Field label="Message"><textarea className="input" rows={3} value={v.body} onChange={(e) => setV({ ...v, body: e.target.value })} /></Field>
          {f.err && <p className="pill pill-red w-full justify-center py-2">{f.err}</p>}
          <button className="btn-primary w-full" disabled={f.busy} onClick={() => f.post("/api/announcements", v)}>{f.busy ? "Posting…" : "Post announcement"}</button>
        </Modal>
      )}
    </>
  );
}

function Field({ label, children }) {
  return <div className="space-y-1"><label className="text-sm font-semibold">{label}</label>{children}</div>;
}
function Modal({ title, children, onClose }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/40 grid place-items-center p-4" onClick={onClose}>
      <div className="card p-6 w-full max-w-md space-y-3" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h3 className="font-display text-xl font-semibold">{title}</h3>
          <button onClick={onClose} className="text-ink-muted text-xl">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}
