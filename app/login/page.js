"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Icon from "@/components/Icon";

const DEMOS = [
  ["Super Admin", "super@sharpvisions.in", "super1234"],
  ["School Admin", "admin@greenwood.test", "admin1234"],
  ["Teacher", "teacher@greenwood.test", "teacher1234"],
  ["Student", "student@greenwood.test", "student1234"],
  ["Parent", "parent@greenwood.test", "parent1234"],
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const googleId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  async function submit(e) {
    e.preventDefault(); setErr(""); setLoading(true);
    try {
      const res = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed");
      router.push("/dashboard"); router.refresh();
    } catch (e) { setErr(e.message); setLoading(false); }
  }

  // Google Identity Services (only if a client id is configured)
  useEffect(() => {
    if (!googleId) return;
    const s = document.createElement("script");
    s.src = "https://accounts.google.com/gsi/client"; s.async = true;
    s.onload = () => {
      window.google?.accounts.id.initialize({
        client_id: googleId,
        callback: async (resp) => {
          const r = await fetch("/api/auth/google", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ credential: resp.credential }) });
          const d = await r.json();
          if (r.ok) { router.push("/dashboard"); router.refresh(); } else setErr(d.error || "Google sign-in failed");
        },
      });
      window.google?.accounts.id.renderButton(document.getElementById("gbtn"), { theme: "outline", size: "large", width: 340, text: "continue_with" });
    };
    document.body.appendChild(s);
  }, [googleId]);

  return (
    <main className="min-h-screen grid md:grid-cols-2 bg-ivory">
      <div className="hidden md:flex flex-col justify-between p-12 text-white bg-ink-900 relative overflow-hidden">
        <div className="absolute -right-20 -top-20 w-80 h-80 rounded-full bg-gold/10 blur-3xl" />
        <div className="absolute -left-10 bottom-10 w-72 h-72 rounded-full bg-forest/30 blur-3xl" />
        <Link href="/" className="flex items-center gap-3 relative">
          <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-gold to-gold-deep grid place-items-center font-display text-xl text-ink-900 font-bold">S</span>
          <b className="font-display text-2xl">Sharpvisions</b>
        </Link>
        <div className="relative">
          <h1 className="font-display text-[40px] font-semibold leading-[1.1]">One platform for<br />every campus.</h1>
          <p className="text-white/65 mt-4 max-w-sm leading-relaxed">Admissions, attendance, examinations, timetables and fees — managed from a single, refined dashboard.</p>
          <div className="flex gap-6 mt-8">
            {[["Modules", "12+"], ["Roles", "5"], ["Schools", "∞"]].map(([l, v]) => (
              <div key={l}><div className="font-display text-2xl font-semibold text-gold">{v}</div><div className="text-xs text-white/50 uppercase tracking-wider">{l}</div></div>
            ))}
          </div>
        </div>
        <p className="text-white/40 text-sm relative">© {new Date().getFullYear()} sharpvisions.in</p>
      </div>

      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="md:hidden flex items-center gap-2 mb-6">
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-gold to-gold-deep grid place-items-center font-display text-ink-900 font-bold">S</span>
            <b className="font-display text-xl">Sharpvisions</b>
          </div>
          <h2 className="font-display text-3xl font-semibold">Sign in</h2>
          <p className="text-ink-muted text-sm mt-1">Welcome back — enter your details to continue.</p>

          <form onSubmit={submit} className="mt-6 space-y-3">
            <div><div className="label mb-1">Email</div>
              <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@school.edu" required /></div>
            <div><div className="label mb-1">Password</div>
              <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required /></div>
            {err && <div className="pill pill-red w-full justify-center py-2">{err}</div>}
            <button className="btn-primary w-full" disabled={loading}>{loading ? "Signing in…" : "Sign in"}</button>
          </form>

          <div className="my-5 flex items-center gap-3 text-ink-muted text-xs">
            <div className="flex-1 h-px bg-line" /> OR <div className="flex-1 h-px bg-line" />
          </div>
          {googleId
            ? <div id="gbtn" className="flex justify-center" />
            : <button onClick={() => setErr("Google sign-in needs NEXT_PUBLIC_GOOGLE_CLIENT_ID configured.")} className="btn-ghost w-full"><Icon name="google" className="w-5 h-5" /> Continue with Google</button>}

          <p className="text-sm text-ink-muted text-center mt-5">New school? <Link href="/signup" className="text-forest font-semibold">Create an account</Link></p>

          <div className="mt-6 border-t border-line pt-4">
            <p className="label mb-2">Quick demo logins</p>
            <div className="grid grid-cols-1 gap-1.5">
              {DEMOS.map(([role, e, p]) => (
                <button key={e} onClick={() => { setEmail(e); setPassword(p); }}
                  className="flex items-center justify-between text-left px-3 py-2 rounded-lg bg-paper border border-line hover:border-forest text-sm transition">
                  <span className="font-semibold">{role}</span><span className="text-ink-muted text-xs">{e}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
