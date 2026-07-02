"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Icon from "@/components/Icon";

const inr = (n) => "₹" + Number(n).toLocaleString("en-IN");

export default function FeesClient({ role }) {
  const router = useRouter();
  const [fees, setFees] = useState(null);
  const [amts, setAmts] = useState({});
  const [busy, setBusy] = useState("");
  const isPayer = ["student", "parent"].includes(role);

  async function load() {
    const res = await fetch("/api/fees");
    const data = await res.json();
    setFees(res.ok ? data.fees : []);
  }
  useEffect(() => { load(); }, []);

  async function pay(fee) {
    const due = fee.amount - fee.paid;
    const amount = Number(amts[fee._id] ?? due);
    if (!amount || amount <= 0) return;
    setBusy(fee._id);
    const res = await fetch("/api/fees", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ feeId: fee._id, payment: amount }) });
    const d = await res.json();
    setBusy("");
    if (res.ok && d.paymentId) { router.push(`/dashboard/receipt?payment=${d.paymentId}`); return; }
    load();
  }

  if (fees === null) return <p className="text-ink-muted">Loading…</p>;
  const collected = fees.reduce((a, f) => a + f.paid, 0);
  const billed = fees.reduce((a, f) => a + f.amount, 0);
  const due = fees.filter((f) => f.status !== "paid").length;

  return (
    <div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        <Box icon="revenue" color="forest" v={inr(collected)} l="Collected" />
        <Box icon="fees" color="amber" v={inr(billed - collected)} l="Outstanding" />
        <Box icon="calendar" color="coral" v={due} l="Pending records" />
        <Box icon="reports" color="violet" v={fees.length} l="Total records" />
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm min-w-[680px]">
          <thead><tr className="text-[11px] uppercase tracking-wider text-ink-muted border-b border-line">
            <th className="text-left px-5 py-3.5 font-bold">Student</th><th className="text-left py-3.5 font-bold">Term</th>
            <th className="text-left py-3.5 font-bold">Total</th><th className="text-left py-3.5 font-bold">Paid</th>
            <th className="text-left py-3.5 font-bold">Balance</th><th className="text-left py-3.5 font-bold">Status</th>
            <th className="px-5 py-3.5"></th>
          </tr></thead>
          <tbody>
            {fees.map((f) => {
              const bal = f.amount - f.paid;
              return (
                <tr key={f._id} className="border-b border-line/60 last:border-0">
                  <td className="px-5 py-3.5 font-semibold">{f.studentId?.name || "—"}</td>
                  <td className="py-3.5 text-ink-soft">{f.term}</td>
                  <td className="py-3.5 tnum">{inr(f.amount)}</td>
                  <td className="py-3.5 tnum">{inr(f.paid)}</td>
                  <td className="py-3.5 tnum font-semibold">{bal > 0 ? inr(bal) : "—"}</td>
                  <td className="py-3.5"><span className={`pill ${f.status === "paid" ? "pill-green" : f.status === "partial" ? "pill-amber" : "pill-red"}`}>{f.status}</span></td>
                  <td className="px-5 py-3.5 text-right">
                    {f.status !== "paid" ? (
                      <div className="flex items-center justify-end gap-2">
                        <input className="input w-28 py-1.5 text-right" type="number" placeholder={String(bal)}
                          value={amts[f._id] ?? ""} onChange={(e) => setAmts({ ...amts, [f._id]: e.target.value })} />
                        <button onClick={() => pay(f)} disabled={busy === f._id} className="btn-primary px-3 py-1.5 text-xs">{busy === f._id ? "…" : isPayer ? "Pay" : "Record"}</button>
                      </div>
                    ) : <span className="text-forest text-xs font-semibold inline-flex items-center gap-1"><Icon name="check" className="w-3.5 h-3.5" /> Cleared</span>}
                  </td>
                </tr>
              );
            })}
            {!fees.length && <tr><td colSpan={7} className="py-10 text-center text-ink-muted">No fee records.</td></tr>}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-ink-muted mt-3">Partial payments are allowed — enter any amount up to the balance. A receipt is generated for every payment.</p>
    </div>
  );
}

function Box({ icon, color, v, l }) {
  const tint = { forest: ["bg-forest-tint", "text-forest"], amber: ["bg-amber-tint", "text-[#9a6a12]"], coral: ["bg-coral-tint", "text-coral"], violet: ["bg-violet-tint", "text-violet"] }[color];
  return (
    <div className="card p-5">
      <div className={`w-10 h-10 rounded-xl grid place-items-center ${tint[0]} ${tint[1]}`}><Icon name={icon} className="w-5 h-5" /></div>
      <div className="font-display text-[26px] font-semibold mt-3 tnum">{v}</div>
      <div className="text-[13px] text-ink-muted font-medium">{l}</div>
    </div>
  );
}
