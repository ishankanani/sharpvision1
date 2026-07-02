import { getSession } from "@/lib/auth";
import { db, ser, sql } from "@/lib/db";
import Topbar from "@/components/Topbar";
import Icon from "@/components/Icon";
import { AddAnnouncementForm } from "@/components/Forms";

export const dynamic = "force-dynamic";

export default async function AnnouncementsPage() {
  const session = getSession();
  const items = ser(
    session.role === "super"
      ? await db.findMany("announcement", {}, { orderBy: { createdAt: "desc" }, limit: 50 })
      : await sql()`select * from announcement where ("schoolId" is null or "schoolId" = ${session.schoolId}) order by "createdAt" desc limit 50`
  );
  const canPost = ["super", "school_admin", "teacher"].includes(session.role);

  return (
    <>
      <div className="flex items-center justify-between flex-wrap gap-3">
        <Topbar title="Communication" sub="School announcements & notices" />
        {canPost && <AddAnnouncementForm />}
      </div>
      <div className="grid md:grid-cols-2 gap-4 mt-2">
        {items.map((a) => (
          <div key={a._id} className="card p-5 flex gap-4">
            <span className="w-11 h-11 rounded-xl bg-gold-tint text-gold-deep grid place-items-center shrink-0"><Icon name="announcements" className="w-5 h-5" /></span>
            <div className="min-w-0">
              <h3 className="font-bold">{a.title}</h3>
              {a.body && <p className="text-sm text-ink-soft mt-1">{a.body}</p>}
              <p className="text-xs text-ink-muted mt-2">
                {a.author} · {new Date(a.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                {a.schoolId == null && <span className="pill pill-violet ml-2">Platform-wide</span>}
              </p>
            </div>
          </div>
        ))}
        {!items.length && <p className="text-ink-muted">No announcements yet.</p>}
      </div>
    </>
  );
}
