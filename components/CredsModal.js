"use client";
import { useState } from "react";
import Icon from "@/components/Icon";

export default function CredsModal({ title = "Login credentials", email, password, note, onClose }) {
  const [copied, setCopied] = useState("");
  function copy(text, which) { navigator.clipboard?.writeText(text); setCopied(which); setTimeout(() => setCopied(""), 1200); }
  return (
    <div className="fixed inset-0 z-[60] bg-black/45 grid place-items-center p-4" onClick={onClose}>
      <div className="card p-6 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-1">
          <h3 className="font-display text-xl font-semibold">{title}</h3>
          <button onClick={onClose} className="text-ink-muted hover:text-ink"><Icon name="close" className="w-5 h-5" /></button>
        </div>
        <p className="text-sm text-ink-muted mb-4">{note || "Share these with the user. The password is shown only once."}</p>
        <Row label="Username / Email" value={email} copied={copied === "e"} onCopy={() => copy(email, "e")} />
        {password && <Row label="Password" value={password} copied={copied === "p"} onCopy={() => copy(password, "p")} mono />}
        <button onClick={onClose} className="btn-primary w-full mt-4">Done</button>
      </div>
    </div>
  );
}

function Row({ label, value, copied, onCopy, mono }) {
  return (
    <div className="mb-3">
      <div className="label mb-1">{label}</div>
      <div className="flex items-center gap-2">
        <code className={`flex-1 bg-ivory border border-line rounded-lg px-3 py-2 text-sm ${mono ? "tracking-wider" : ""} break-all`}>{value}</code>
        <button onClick={onCopy} className="btn-ghost px-3 py-2">{copied ? <Icon name="check" className="w-4 h-4 text-forest" /> : "Copy"}</button>
      </div>
    </div>
  );
}
