"use client";
import { useEffect, useState } from "react";
import Icon from "@/components/Icon";

// Config-driven module page. `fields` defines the add form + table columns.
export default function ResourcePage({ type, title, icon, intro, fields, canManage }) {
  const [items, setItems] = useState(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({});
  const [busy, setBusy] = useState(false);

  async function load() {
    const res = await fetch(`/api/resources?type=${type}`);
    const data = await res.json();
    setItems(res.ok ? data.items : []);
  }
  useEffect(() => { load(); }, [type]);

  async function add() {
    setBusy(true);
    await fetch("/api/resources", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, fields: form }),
    });
    setBusy(false); setOpen(false); setForm({}); load();
  }
  async function del(id) {
    await fetch(`/api/resources?id=${id}`, { method: "DELETE" });
    load();
  }

  return (
    <>
      <div className="flex items-center justify-between flex-wrap gap-3 mb-2 pl-12 md:pl-0">
        <div>
          <h1 className="font-display text-[26px] md:text-[30px] font-semibold tracking-tight">{title}</h1>
          {intro && <p className="text-sm text-ink-muted font-medium">{intro}</p>}
        </div>
        {canManage && <button className="btn-primary" onClick={() => setOpen(true)}><Icon name="plus" className="w-4 h-4" /> Add</button>}
      </div>

      <div className="card p-5 mt-2 overflow-x-auto">
        {items === null ? <p className="text-ink-muted">Loading…</p> : (
          <table className="w-full text-sm min-w-[480px]">
            <thead><tr className="text-[11px] uppercase tracking-wide text-ink-muted">
              {fields.map((f) => <th key={f.name} className="text-left pb-3 font-bold">{f.label}</th>)}
              {canManage && <th className="pb-3"></th>}
            </tr></thead>
            <tbody>
              {items.map((it) => (
                <tr key={it._id} className="border-t border-line/60 hover:bg-ivory">
                  {fields.map((f, i) => (
                    <td key={f.name} className={`py-3 ${i === 0 ? "font-bold text-ink" : "text-ink-soft"}`}>
                      {it.fields?.[f.name] ?? "—"}
                    </td>
                  ))}
                  {canManage && (
                    <td className="py-3 text-right">
                      <button onClick={() => del(it._id)} className="text-coral text-xs font-bold hover:underline">Delete</button>
                    </td>
                  )}
                </tr>
              ))}
              {!items.length && <tr><td colSpan={fields.length + 1} className="py-8 text-center text-ink-muted">Nothing here yet.</td></tr>}
            </tbody>
          </table>
        )}
      </div>

      {open && (
        <div className="fixed inset-0 z-50 bg-black/40 grid place-items-center p-4" onClick={() => setOpen(false)}>
          <div className="card p-6 w-full max-w-md space-y-3" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-semibold">Add — {title}</h3>
              <button onClick={() => setOpen(false)} className="text-ink-muted text-xl">✕</button>
            </div>
            {fields.map((f) => (
              <div key={f.name} className="space-y-1">
                <label className="text-sm font-semibold">{f.label}</label>
                <input className="input" type={f.type || "text"} placeholder={f.placeholder || ""}
                  value={form[f.name] || ""} onChange={(e) => setForm({ ...form, [f.name]: e.target.value })} />
              </div>
            ))}
            <button className="btn-primary w-full" disabled={busy} onClick={add}>{busy ? "Saving…" : "Save"}</button>
          </div>
        </div>
      )}
    </>
  );
}
