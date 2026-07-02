"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { FEATURE_MAP } from "@/lib/features";
import Icon from "@/components/Icon";

function loadRazorpay() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true); s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

export default function BuyPlan({ plans, currentPlanId, schoolName }) {
  const router = useRouter();
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState("");

  async function buy(planId) {
    setBusy(planId); setMsg("");
    try {
      const res = await fetch("/api/membership/checkout", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ planId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Checkout failed");

      // Demo mode: activate immediately (no live charge)
      if (data.demo) {
        await fetch("/api/membership/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ demo: true, planId }) });
        setMsg("Membership activated (demo mode — no live charge). Add Razorpay keys to take real payments.");
        router.refresh(); setBusy(""); return;
      }

      // Real Razorpay checkout
      const ok = await loadRazorpay();
      if (!ok) throw new Error("Could not load Razorpay");
      const rzp = new window.Razorpay({
        key: data.keyId, amount: data.amount, currency: data.currency,
        name: schoolName || "Sharpvisions", description: `${data.planName} membership`,
        order_id: data.orderId,
        handler: async (resp) => {
          const v = await fetch("/api/membership/verify", {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ planId, razorpay_order_id: resp.razorpay_order_id, razorpay_payment_id: resp.razorpay_payment_id, razorpay_signature: resp.razorpay_signature }),
          });
          if (v.ok) { setMsg("Payment successful — membership active."); router.refresh(); }
          else setMsg("Payment could not be verified.");
        },
        theme: { color: "#0E5239" },
      });
      rzp.open();
      setBusy("");
    } catch (e) { setMsg(e.message); setBusy(""); }
  }

  return (
    <div>
      {msg && <p className="card-flat p-3 mb-4 text-sm text-forest bg-forest-tint border-forest-tint">{msg}</p>}
      <div className="grid lg:grid-cols-3 gap-4">
        {plans.map((p) => {
          const current = String(p._id) === String(currentPlanId);
          const premium = p.name === "Premium";
          return (
            <div key={p._id} className={`card p-6 relative ${current ? "ring-2 ring-forest" : ""} ${premium ? "bg-ink-900 text-white border-ink-900" : ""}`}>
              {current && <span className="pill pill-green absolute top-4 right-4"><Icon name="check" className="w-3 h-3" /> Current</span>}
              <h3 className={`font-semibold ${premium ? "text-gold" : "text-ink-muted"}`}>{p.name}</h3>
              <div className={`font-display text-4xl font-semibold my-2 ${premium ? "text-white" : "text-ink"}`}>
                ₹{(p.price / 1000).toLocaleString("en-IN")}k
                <span className={`text-base font-sans font-semibold ${premium ? "text-white/60" : "text-ink-muted"}`}>/{p.cycle === "yearly" ? "yr" : "mo"}</span>
              </div>
              <ul className="space-y-2 my-4">
                {p.features.map((k) => (
                  <li key={k} className={`text-sm flex gap-2 ${premium ? "text-white/85" : "text-ink-soft"}`}>
                    <Icon name={FEATURE_MAP[k]?.icon || "check"} className={`w-4 h-4 shrink-0 ${premium ? "text-gold" : "text-forest"}`} />{FEATURE_MAP[k]?.label || k}
                  </li>
                ))}
                {!p.features.length && <li className="text-sm text-ink-muted">No modules configured.</li>}
              </ul>
              <button onClick={() => buy(p._id)} disabled={current || busy === p._id}
                className={current ? "btn-ghost w-full" : premium ? "btn-gold w-full" : "btn-primary w-full"}>
                {current ? "Active plan" : busy === p._id ? "Processing…" : "Buy with Razorpay"}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
