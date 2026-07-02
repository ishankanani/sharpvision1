"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function SignupPage() {
  const router = useRouter();
  const [v, setV] = useState({ schoolName: "", name: "", email: "", password: "" });
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault(); setErr(""); setLoading(true);
    try {
      const res = await fetch("/api/auth/signup", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(v) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not sign up");
      router.push("/dashboard"); router.refresh();
    } catch (e) { setErr(e.message); setLoading(false); }
  }

  return (
    <main className="min-h-screen grid md:grid-cols-2 bg-ivory">
      <div className="hidden md:flex flex-col justify-between p-12 text-white bg-ink-900 relative overflow-hidden">
        <div className="absolute -right-20 -top-20 w-80 h-80 rounded-full bg-gold/10 blur-3xl" />
        <Link href="/" className="flex items-center gap-3 relative">
          <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-gold to-gold-deep grid place-items-center font-display text-xl text-ink-900 font-bold">S</span>
          <b className="font-display text-2xl">Sharpvisions</b>
        </Link>
        <div className="relative">
          <h1 className="font-display text-[40px] font-semibold leading-[1.1]">Start your<br />14-day trial.</h1>
          <p className="text-white/65 mt-4 max-w-sm leading-relaxed">Create your school workspace in under a minute. Pick a membership later to unlock modules — pay securely with Razorpay.</p>
        </div>
        <p className="text-white/40 text-sm relative">© {new Date().getFullYear()} sharpvisions.in</p>
      </div>

      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <h2 className="font-display text-3xl font-semibold">Create your school</h2>
          <p className="text-ink-muted text-sm mt-1">You'll be the school administrator.</p>
          <form onSubmit={submit} className="mt-6 space-y-3">
            <div><div className="label mb-1">School name</div><input className="input" value={v.schoolName} onChange={(e) => setV({ ...v, schoolName: e.target.value })} required /></div>
            <div><div className="label mb-1">Your name</div><input className="input" value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} required /></div>
            <div><div className="label mb-1">Email</div><input className="input" type="email" value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} required /></div>
            <div><div className="label mb-1">Password</div><input className="input" type="password" value={v.password} onChange={(e) => setV({ ...v, password: e.target.value })} required /></div>
            {err && <div className="pill pill-red w-full justify-center py-2">{err}</div>}
            <button className="btn-primary w-full" disabled={loading}>{loading ? "Creating…" : "Create account"}</button>
          </form>
          <p className="text-sm text-ink-muted text-center mt-5">Already have an account? <Link href="/login" className="text-forest font-semibold">Sign in</Link></p>
        </div>
      </div>
    </main>
  );
}
