import { getContext } from "@/lib/access";
import { db, ser } from "@/lib/db";
import PrintButton from "@/components/PrintButton";

export const dynamic = "force-dynamic";
const inr = (n) => "₹" + Number(n).toLocaleString("en-IN");

export default async function ReceiptPage({ searchParams }) {
  const ctx = await getContext();
  const pay = ser(await db.findById("payment", searchParams.payment));
  if (!pay) return <div className="card p-6">Receipt not found.</div>;
  // scope: school staff of same school, or the paying student/parent
  const sameSchool = ctx.session.schoolId && String(ctx.session.schoolId) === String(pay.schoolId);
  const owner = ["student", "parent"].includes(ctx.session.role) && String(ctx.session.linkedStudentId) === String(pay.studentId);
  if (ctx.session.role !== "super" && !sameSchool && !owner) return <div className="card p-6">Not authorised.</div>;
  const school = ser(await db.findById("school", pay.schoolId));

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-4 print:hidden">
        <h1 className="font-display text-2xl font-semibold">Fee Receipt</h1>
        <PrintButton />
      </div>

      <div className="card p-8" id="receipt">
        <div className="flex items-start justify-between border-b-2 border-ink pb-5 mb-5">
          <div className="flex items-center gap-3">
            <span className="w-12 h-12 rounded-xl bg-forest text-white grid place-items-center font-display text-2xl font-bold">{(school?.name || "S")[0]}</span>
            <div>
              <div className="font-display text-2xl font-semibold text-ink leading-tight">{school?.name || "School"}</div>
              <div className="text-sm text-ink-muted">{school?.city ? school.city + " · " : ""}Fee Receipt</div>
            </div>
          </div>
          <div className="text-right text-sm">
            <div className="label">Receipt No.</div>
            <div className="font-bold tnum">{pay.receiptNo}</div>
            <div className="text-ink-muted mt-1">{new Date(pay.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}</div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-6 text-sm">
          <Info label="Student" value={pay.studentName} />
          <Info label="Class / Standard" value={pay.className || "—"} />
          <Info label="Term" value={pay.term || "—"} />
        </div>

        <table className="w-full text-sm mb-6">
          <thead><tr className="border-b border-line text-ink-muted text-xs uppercase tracking-wider">
            <th className="text-left py-2.5">Description</th><th className="text-right py-2.5">Amount</th>
          </tr></thead>
          <tbody>
            <tr className="border-b border-line/60"><td className="py-3">Total fee ({pay.term})</td><td className="py-3 text-right tnum">{inr(pay.total)}</td></tr>
            <tr className="border-b border-line/60"><td className="py-3 font-semibold text-forest">Amount paid (this receipt)</td><td className="py-3 text-right tnum font-bold text-forest">{inr(pay.amount)}</td></tr>
          </tbody>
        </table>

        <div className={`flex items-center justify-between rounded-xl p-4 ${pay.balanceAfter > 0 ? "bg-amber-tint" : "bg-forest-tint"}`}>
          <span className={`font-semibold ${pay.balanceAfter > 0 ? "text-[#9a6a12]" : "text-forest"}`}>
            {pay.balanceAfter > 0 ? "Balance remaining" : "Fully paid — no balance"}
          </span>
          <span className={`font-display text-2xl font-bold tnum ${pay.balanceAfter > 0 ? "text-[#9a6a12]" : "text-forest"}`}>{inr(pay.balanceAfter)}</span>
        </div>

        <div className="flex items-end justify-between mt-10">
          <div className="text-xs text-ink-muted">Received by: {pay.takenBy || "—"}<br />This is a computer-generated receipt.</div>
          <div className="text-center"><div className="w-40 border-t border-ink pt-1 text-xs text-ink-muted">Authorised Signature</div></div>
        </div>
      </div>
    </div>
  );
}

function Info({ label, value }) {
  return <div><div className="label mb-0.5">{label}</div><div className="font-semibold text-ink">{value}</div></div>;
}
