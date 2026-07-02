"use client";
import { useState } from "react";
import Icon from "@/components/Icon";

const ROLE_PILL = { super: "pill-violet", school_admin: "pill-sky", teacher: "pill-green", student: "pill-amber", parent: "pill-gray" };
const ROLES = ["super", "school_admin", "teacher", "student", "parent"];

export default function UsersTable({ users, schools, schoolName }) {
  const [q, setQ] = useState("");
  const [role, setRole] = useState("");
  const [school, setSchool] = useState("");

  const list = users
    .filter((u) => (role ? u.role === role : true))
    .filter((u) => (school ? String(u.schoolId) === school : true))
    .filter((u) => (q ? (u.name + " " + u.email).toLowerCase().includes(q.toLowerCase()) : true));

  return (
    <>
      <div className="flex items-center gap-3 mb-4 flex-wrap">
        <div className="relative">
          <Icon name="search" className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input className="input pl-9 w-60" placeholder="Search name or email" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select className="input w-auto" value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="">All roles</option>
          {ROLES.map((r) => <option key={r} value={r}>{r.replace("_", " ")}</option>)}
        </select>
        <select className="input w-auto" value={school} onChange={(e) => setSchool(e.target.value)}>
          <option value="">All schools</option>
          {schools.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
        </select>
        <span className="text-sm text-ink-muted ml-auto">{list.length} of {users.length}</span>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm min-w-[560px]">
          <thead><tr className="text-[11px] uppercase tracking-wider text-ink-muted border-b border-line">
            <th className="text-left px-5 py-3.5 font-bold">Name</th><th className="text-left py-3.5 font-bold">Email</th>
            <th className="text-left py-3.5 font-bold">Role</th><th className="text-left px-5 py-3.5 font-bold">School</th>
          </tr></thead>
          <tbody>
            {list.map((u) => (
              <tr key={u._id} className="border-b border-line/60 last:border-0 hover:bg-ivory/60">
                <td className="px-5 py-3.5 font-semibold">{u.name}</td>
                <td className="py-3.5 text-ink-soft">{u.email}</td>
                <td className="py-3.5"><span className={`pill ${ROLE_PILL[u.role]}`}>{u.role.replace("_", " ")}</span></td>
                <td className="px-5 py-3.5 text-ink-soft">{u.schoolId ? (schoolName[String(u.schoolId)] || "—") : "Platform"}</td>
              </tr>
            ))}
            {!list.length && <tr><td colSpan={4} className="py-10 text-center text-ink-muted">No users match these filters.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
