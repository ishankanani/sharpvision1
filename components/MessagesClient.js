"use client";
import { useEffect, useState } from "react";

export default function MessagesClient() {
  const [data, setData] = useState(null);
  const [to, setTo] = useState("");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    const res = await fetch("/api/messages");
    const d = await res.json();
    setData(res.ok ? d : { messages: [], contacts: [], me: null });
  }
  useEffect(() => { load(); }, []);

  async function send() {
    if (!to || !body) return;
    setBusy(true);
    await fetch("/api/messages", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ toId: to, body }),
    });
    setBody(""); setBusy(false); load();
  }

  if (!data) return <p className="text-ink-muted">Loading…</p>;

  return (
    <div className="grid lg:grid-cols-[1fr_1.6fr] gap-4">
      <div className="card p-5 h-fit">
        <h3 className="font-bold mb-3">✏ New message</h3>
        <select className="input mb-2" value={to} onChange={(e) => setTo(e.target.value)}>
          <option value="">Select recipient…</option>
          {data.contacts.map((c) => <option key={c._id} value={c._id}>{c.name} ({c.role.replace("_", " ")})</option>)}
        </select>
        <textarea className="input mb-2" rows={4} placeholder="Type your message…" value={body} onChange={(e) => setBody(e.target.value)} />
        <button className="btn-primary w-full" disabled={busy || !to || !body} onClick={send}>{busy ? "Sending…" : "Send"}</button>
        {!data.contacts.length && <p className="text-xs text-ink-muted mt-2">No other users in your school yet.</p>}
      </div>

      <div className="card p-5">
        <h3 className="font-bold mb-3">Conversations</h3>
        <div className="space-y-2">
          {data.messages.map((m) => {
            const mine = String(m.fromId) === String(data.me);
            return (
              <div key={m._id} className={`max-w-[80%] rounded-2xl px-4 py-2.5 ${mine ? "ml-auto bg-forest text-white" : "bg-ivory"}`}>
                <div className="text-[11px] opacity-70 mb-0.5">{mine ? `You → ${m.toName}` : m.fromName}</div>
                <div className="text-sm">{m.body}</div>
              </div>
            );
          })}
          {!data.messages.length && <p className="text-ink-muted text-sm py-4">No messages yet. Start a conversation.</p>}
        </div>
      </div>
    </div>
  );
}
