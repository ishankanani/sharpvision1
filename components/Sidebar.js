"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import Icon from "@/components/Icon";

const ROLE_LABEL = {
  super: "Super Admin", school_admin: "School Admin",
  teacher: "Teacher", student: "Student", parent: "Parent",
};

export default function Sidebar({ session, nav, planName }) {
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login"); router.refresh();
  }
  const initials = session.name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();

  return (
    <>
      <button onClick={() => setOpen(!open)}
        className="md:hidden fixed top-4 left-4 z-50 w-10 h-10 rounded-xl bg-paper border border-line grid place-items-center text-ink shadow-soft">
        <Icon name={open ? "close" : "dashboard"} className="w-5 h-5" />
      </button>

      <aside className={`fixed md:sticky top-0 z-40 h-screen w-[268px] shrink-0 bg-ink-900 text-white/90 flex flex-col transition-transform
        ${open ? "translate-x-0" : "-translate-x-full md:translate-x-0"}`}>
        <div className="flex items-center gap-3 px-5 h-[68px] border-b border-white/10">
          <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-gold to-gold-deep grid place-items-center font-display text-ink-900 text-lg font-bold">S</span>
          <div className="leading-tight">
            <b className="font-display text-[17px] text-white tracking-tight">Sharpvisions</b>
            <div className="text-[10px] uppercase tracking-[0.18em] text-white/40">{ROLE_LABEL[session.role]}</div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5 scrollbar-thin">
          {nav.map((it) => {
            const active = path === it.href;
            return (
              <Link key={it.href} href={it.href} onClick={() => setOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13.5px] font-medium transition-colors
                  ${active ? "bg-white/10 text-white" : "text-white/55 hover:text-white hover:bg-white/[0.06]"}`}>
                <Icon name={it.icon} className={`w-[18px] h-[18px] ${active ? "text-gold" : ""}`} />
                {it.label}
                {active && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-gold" />}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10">
          {planName && (
            <div className="flex items-center gap-2 px-3 py-2 mb-2 rounded-lg bg-white/[0.06]">
              <Icon name="membership" className="w-4 h-4 text-gold" />
              <span className="text-xs font-semibold text-white/80">{planName} plan</span>
            </div>
          )}
          <div className="flex items-center gap-3 px-2 py-1.5">
            <span className="w-9 h-9 rounded-full bg-white/10 grid place-items-center text-xs font-bold text-white">{initials}</span>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold text-white truncate">{session.name}</p>
              <p className="text-[11px] text-white/45 truncate">{session.email}</p>
            </div>
            <button onClick={logout} title="Sign out" className="text-white/45 hover:text-white p-1.5">
              <Icon name="logout" className="w-[18px] h-[18px]" />
            </button>
          </div>
        </div>
      </aside>
      {open && <div className="md:hidden fixed inset-0 bg-black/40 z-30" onClick={() => setOpen(false)} />}
    </>
  );
}
