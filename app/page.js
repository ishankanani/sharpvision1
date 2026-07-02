import Link from "next/link";
import { getSession } from "@/lib/auth";
import Icon from "@/components/Icon";
import Reveal from "@/components/Reveal";
import Counter from "@/components/Counter";

export const dynamic = "force-dynamic";

const FEATURES = [
  ["school", "forest", "Multi-School Control", "Run unlimited schools from one console with fully isolated data and per-school branding."],
  ["membership", "gold", "Memberships & Billing", "Basic, Standard and Premium plans with Razorpay checkout, renewals and live entitlements."],
  ["reports", "sky", "Live Analytics", "Revenue, attendance and academic performance — visualised the moment they change."],
  ["students", "coral", "Student Lifecycle", "Admissions, auto-generated logins, promotions and records in one clean profile."],
  ["fees", "violet", "Fee Engine", "Partial payments, instant printable receipts and due tracking that runs itself."],
  ["attendance", "forest", "Smart Attendance", "Class-scoped, teacher-locked attendance with timetable-aware shortcuts."],
];
const ROLES = [
  ["system", "Super Admin", "Owns schools, plans and platform-wide revenue."],
  ["school", "School Admin", "Runs one campus — classes, staff, fees and access."],
  ["teachers", "Teacher", "Marks attendance and enters results for their subjects."],
  ["students", "Student", "Sees timetable, results, attendance and pays fees."],
  ["permissions", "Parent", "Follows a child's attendance, results and dues."],
];
const PLANS = [
  ["Basic", "9k", ["Students", "Attendance", "Fees", "Messaging"], false],
  ["Premium", "48k", ["Everything in Standard", "Timetable & Library", "Reports & Insights", "Priority support"], true],
  ["Standard", "24k", ["Everything in Basic", "Exams & Results", "Materials & Assignments", "Timetable"], false],
];
const TINT = { forest: ["bg-forest-tint", "text-forest"], gold: ["bg-gold-tint", "text-gold-deep"], sky: ["bg-sky-tint", "text-sky"], coral: ["bg-coral-tint", "text-coral"], violet: ["bg-violet-tint", "text-violet"] };

export default function Home() {
  const session = getSession();
  return (
    <main className="min-h-screen bg-ivory overflow-x-hidden">
      <nav className="sticky top-0 z-40 backdrop-blur-md bg-ivory/80 border-b border-line/70">
        <div className="max-w-6xl mx-auto px-6 flex items-center py-4 gap-7">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-forest to-forest-2 text-white grid place-items-center font-display text-lg font-bold shadow-soft">S</span>
            <b className="font-display text-xl tracking-tight">Sharpvisions</b>
          </Link>
          <div className="ml-auto hidden md:flex items-center gap-7 text-sm font-semibold text-ink-soft">
            <a href="#features" className="link-underline">Features</a>
            <a href="#roles" className="link-underline">Roles</a>
            <a href="#pricing" className="link-underline">Pricing</a>
          </div>
          <div className="flex gap-2.5">
            {session ? (
              <Link href="/dashboard" className="btn-primary">Dashboard</Link>
            ) : (
              <>
                <Link href="/login" className="btn-ghost hidden sm:inline-flex">Sign in</Link>
                <Link href="/signup" className="btn-primary">Get started</Link>
              </>
            )}
          </div>
        </div>
      </nav>

      <header className="relative">
        <div className="absolute inset-0 gradient-anim" style={{ background: "radial-gradient(55% 50% at 80% -5%, #E3EFE7 0%, transparent 60%), radial-gradient(45% 45% at 0% 25%, #F5ECD6 0%, transparent 55%), radial-gradient(40% 40% at 100% 80%, #E1ECF4 0%, transparent 60%)" }} />
        <div className="absolute top-24 right-[8%] w-72 h-72 rounded-full bg-forest/10 blur-3xl anim-float" />
        <div className="absolute bottom-10 left-[5%] w-72 h-72 rounded-full bg-gold/10 blur-3xl anim-float2" />

        <div className="relative max-w-6xl mx-auto px-6 grid md:grid-cols-2 gap-12 items-center py-16 md:py-24">
          <div>
            <span className="anim-fade-up inline-flex items-center gap-2 pill bg-paper border border-line text-forest shadow-soft">
              <Icon name="spark" className="w-3.5 h-3.5" /> Multi-School ERP Platform
            </span>
            <h1 className="anim-fade-up font-display text-[44px] md:text-[60px] font-semibold leading-[1.04] mt-5 tracking-tight" style={{ animationDelay: ".08s" }}>
              One platform to run<br /><span className="text-forest">every school</span> you manage.
            </h1>
            <p className="anim-fade-up text-lg text-ink-soft mt-5 max-w-md leading-relaxed" style={{ animationDelay: ".16s" }}>
              Admissions, attendance, exams, timetables and fees — unified in one refined system, with Razorpay-powered memberships.
            </p>
            <div className="anim-fade-up flex gap-3 mt-7 flex-wrap" style={{ animationDelay: ".24s" }}>
              <Link href="/signup" className="btn-primary shine">Start free trial</Link>
              <a href="#features" className="btn-ghost">Explore features</a>
            </div>
            <div className="anim-fade-up grid grid-cols-3 gap-6 mt-10 max-w-sm" style={{ animationDelay: ".32s" }}>
              <Stat v={<Counter to={12} suffix="+" />} l="Modules" />
              <Stat v={<Counter to={5} />} l="Roles" />
              <Stat v={<>&#8734;</>} l="Schools" />
            </div>
          </div>

          <div className="anim-float2" style={{ animationDelay: ".2s" }}>
            <div className="card p-5 shadow-lg2">
              <div className="flex items-center gap-2 px-1 pb-3 border-b border-line/70">
                <span className="w-2.5 h-2.5 rounded-full bg-coral/70" /><span className="w-2.5 h-2.5 rounded-full bg-amber/70" /><span className="w-2.5 h-2.5 rounded-full bg-forest/60" />
                <span className="ml-2 text-xs font-bold text-ink-muted">Super Admin &middot; Overview</span>
                <span className="ml-auto w-2 h-2 rounded-full bg-forest" style={{ animation: "svPulse 1.8s infinite" }} />
              </div>
              <div className="grid grid-cols-2 gap-3 mt-3">
                {[["school", "forest", "24", "Schools"], ["revenue", "gold", "\u20B92.1L", "Revenue/mo"], ["students", "sky", "11.4k", "Students"], ["reports", "violet", "+12%", "Growth"]].map(([ic, c, v, l], i) => (
                  <div key={l} className="anim-scale-in bg-ivory rounded-xl p-3.5 border border-line" style={{ animationDelay: `${0.3 + i * 0.1}s` }}>
                    <div className={`w-8 h-8 rounded-lg grid place-items-center ${TINT[c][0]} ${TINT[c][1]}`}><Icon name={ic} className="w-4 h-4" /></div>
                    <div className="font-display text-xl font-semibold mt-2 tnum">{v}</div>
                    <div className="text-[11px] text-ink-muted font-semibold">{l}</div>
                  </div>
                ))}
              </div>
              <div className="mt-3 bg-ivory rounded-xl p-4 border border-line">
                <div className="flex items-center justify-between mb-3"><span className="text-xs font-bold text-ink-muted">Revenue by school</span><span className="pill pill-green">Live</span></div>
                <div className="flex items-end gap-2 h-24">
                  {[60, 38, 82, 50, 70, 45, 90].map((h, i) => (
                    <div key={i} className="flex-1 rounded-t-md bg-gradient-to-t from-forest to-forest-2/70 bar-grow" style={{ height: `${h}%`, animationDelay: `${0.5 + i * 0.08}s` }} />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="border-y border-line/70 bg-paper/50">
        <div className="max-w-6xl mx-auto px-6 py-6 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[[<Counter key="a" to={11400} suffix="+" />, "Students managed"], [<Counter key="b" to={98} suffix="%" />, "On-time fee tracking"], [<Counter key="c" to={24} suffix="/7" />, "Cloud availability"], [<Counter key="d" to={5} />, "Tailored roles"]].map(([v, l], i) => (
            <div key={i}><div className="font-display text-2xl font-semibold text-forest tnum">{v}</div><div className="text-xs text-ink-muted font-semibold mt-0.5">{l}</div></div>
          ))}
        </div>
      </div>

      <section id="features" className="max-w-6xl mx-auto px-6 py-24">
        <Reveal className="text-center max-w-xl mx-auto mb-14">
          <div className="text-xs font-extrabold tracking-[2px] uppercase text-gold-deep">Everything included</div>
          <h2 className="font-display text-4xl md:text-5xl font-semibold mt-3 tracking-tight">A complete school operating system</h2>
          <p className="text-ink-soft mt-4">Every module talks to the others — set a plan once and the right people see the right tools.</p>
        </Reveal>
        <div className="grid md:grid-cols-3 gap-4">
          {FEATURES.map(([ic, c, t, d], i) => (
            <Reveal key={t} delay={(i % 3) * 90}>
              <div className="card p-6 hover-lift h-full">
                <div className={`w-12 h-12 rounded-xl grid place-items-center mb-4 ${TINT[c][0]} ${TINT[c][1]}`}><Icon name={ic} className="w-6 h-6" /></div>
                <h3 className="text-lg font-bold mb-1.5">{t}</h3>
                <p className="text-ink-soft text-sm leading-relaxed">{d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section id="roles" className="bg-ink-900 text-white py-24 relative overflow-hidden">
        <div className="absolute -top-24 right-0 w-96 h-96 rounded-full bg-forest/20 blur-3xl anim-float" />
        <div className="absolute bottom-0 -left-20 w-96 h-96 rounded-full bg-gold/10 blur-3xl anim-float2" />
        <div className="relative max-w-6xl mx-auto px-6">
          <Reveal className="text-center max-w-xl mx-auto mb-14">
            <div className="text-xs font-extrabold tracking-[2px] uppercase text-gold">One system, five views</div>
            <h2 className="font-display text-4xl md:text-5xl font-semibold mt-3 tracking-tight">Built for everyone on campus</h2>
          </Reveal>
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {ROLES.map(([ic, t, d], i) => (
              <Reveal key={t} delay={i * 80}>
                <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 h-full hover:bg-white/[0.07] transition">
                  <span className="w-11 h-11 rounded-xl bg-gold/15 text-gold grid place-items-center mb-4"><Icon name={ic} className="w-5 h-5" /></span>
                  <h3 className="font-semibold">{t}</h3>
                  <p className="text-white/55 text-sm mt-1 leading-relaxed">{d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="pricing" className="max-w-6xl mx-auto px-6 py-24">
        <Reveal className="text-center max-w-xl mx-auto mb-14">
          <div className="text-xs font-extrabold tracking-[2px] uppercase text-gold-deep">Memberships</div>
          <h2 className="font-display text-4xl md:text-5xl font-semibold mt-3 tracking-tight">Plans that scale with you</h2>
          <p className="text-ink-soft mt-4">Schools purchase a membership; editing a plan updates every school on it instantly. Pay securely with Razorpay.</p>
        </Reveal>
        <div className="grid md:grid-cols-3 gap-4 items-center">
          {PLANS.map(([name, price, feats, hot], i) => (
            <Reveal key={name} delay={i * 90}>
              <div className={`card p-7 ${hot ? "bg-ink-900 text-white border-ink-900 md:scale-[1.05] shadow-lg2" : "hover-lift"}`}>
                {hot && <span className="pill pill-gold mb-3"><Icon name="spark" className="w-3 h-3" /> Most popular</span>}
                <h3 className={`font-semibold ${hot ? "text-gold" : "text-ink-muted"}`}>{name}</h3>
                <div className={`font-display text-4xl font-semibold my-2 ${hot ? "text-white" : "text-ink"}`}>&#8377;{price}<span className={`text-base font-sans font-semibold ${hot ? "text-white/55" : "text-ink-muted"}`}>/yr</span></div>
                <ul className="space-y-2 my-5">
                  {feats.map((f) => (
                    <li key={f} className={`text-sm flex gap-2 ${hot ? "text-white/85" : "text-ink-soft"}`}>
                      <Icon name="check" className={`w-4 h-4 shrink-0 ${hot ? "text-gold" : "text-forest"}`} />{f}
                    </li>
                  ))}
                </ul>
                <Link href="/signup" className={hot ? "btn-gold w-full" : "btn-primary w-full"}>Choose {name}</Link>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 pb-24">
        <Reveal>
          <div className="rounded-3xl bg-gradient-to-br from-forest to-forest-2 text-white p-10 md:p-14 text-center relative overflow-hidden shine">
            <div className="absolute -top-16 -right-10 w-72 h-72 rounded-full bg-gold/15 blur-3xl" />
            <h2 className="relative font-display text-3xl md:text-4xl font-semibold tracking-tight">Bring your whole campus online today</h2>
            <p className="relative text-white/75 mt-3 max-w-md mx-auto">Spin up your school workspace in under a minute — free for 14 days, no card required.</p>
            <div className="relative flex gap-3 justify-center mt-7 flex-wrap">
              <Link href="/signup" className="btn-gold">Create your school</Link>
              <Link href="/login" className="btn-ghost border-white/30 text-white hover:bg-white/10 hover:text-white hover:border-white/50">Sign in</Link>
            </div>
          </div>
        </Reveal>
      </section>

      <footer className="border-t border-line bg-paper">
        <div className="max-w-6xl mx-auto px-6 py-10 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-forest text-white grid place-items-center font-display font-bold">S</span>
            <b className="font-display text-lg">Sharpvisions</b>
          </div>
          <p className="text-sm text-ink-muted">One platform. Every school. &middot; &copy; {new Date().getFullYear()} sharpvisions.in</p>
        </div>
      </footer>
    </main>
  );
}

function Stat({ v, l }) {
  return <div><div className="font-display text-2xl font-semibold text-forest tnum">{v}</div><span className="text-xs text-ink-muted font-semibold">{l}</span></div>;
}
