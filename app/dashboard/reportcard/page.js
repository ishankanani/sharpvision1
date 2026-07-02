import { getContext } from "@/lib/access";
import { db, ser } from "@/lib/db";
import PrintButton from "@/components/PrintButton";

export const dynamic = "force-dynamic";

export default async function ReportCard({ searchParams }) {
  const ctx = await getContext();
  const { student: studentId, exam: examId } = searchParams;
  const [student, exam, mark] = (await Promise.all([
    db.findById("student", studentId),
    db.findById("exam", examId),
    db.findOne("mark", { studentId, examId }),
  ])).map(ser);
  const school = student ? ser(await db.findById("school", student.schoolId)) : null;
  if (!student || !exam) return <div className="card p-6">Report card not found.</div>;

  const total = mark ? mark.scores.reduce((a, s) => a + s.marks, 0) : 0;
  const max = mark ? mark.scores.length * 100 : 0;
  const pct = max ? Math.round((total / max) * 100) : 0;
  const grade = pct >= 90 ? "A+" : pct >= 80 ? "A" : pct >= 70 ? "B+" : pct >= 60 ? "B" : pct >= 40 ? "C" : "D";

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex justify-between items-center mb-4 print:hidden">
        <h1 className="font-display text-2xl font-semibold">Report Card</h1>
        <PrintButton />
      </div>
      <div className="card p-8" id="card">
        <div className="text-center border-b border-line pb-4 mb-4">
          <div className="font-display text-2xl font-semibold text-forest">{school?.name || "School"}</div>
          <div className="text-ink-muted text-sm">{exam.title} · Class {exam.className}</div>
        </div>
        <div className="flex justify-between mb-4 text-sm">
          <div><span className="text-ink-muted">Student</span><div className="font-bold">{student.name}</div></div>
          <div><span className="text-ink-muted">Roll</span><div className="font-bold">{student.roll || "—"}</div></div>
          <div><span className="text-ink-muted">Class</span><div className="font-bold">{student.className}</div></div>
        </div>
        <table className="w-full text-sm mb-4">
          <thead><tr className="border-b border-line text-ink-muted text-xs uppercase">
            <th className="text-left py-2">Subject</th><th className="text-right py-2">Marks</th><th className="text-right py-2">Out of</th>
          </tr></thead>
          <tbody>
            {(mark?.scores || []).map((s) => (
              <tr key={s.subject} className="border-b border-line/50">
                <td className="py-2 font-semibold">{s.subject}</td>
                <td className="py-2 text-right tnum font-bold">{s.marks}</td>
                <td className="py-2 text-right text-ink-muted">100</td>
              </tr>
            ))}
            {!mark && <tr><td colSpan={3} className="py-4 text-center text-ink-muted">Marks not entered yet.</td></tr>}
          </tbody>
        </table>
        <div className="flex justify-between items-center bg-forest-tint rounded-xl p-4">
          <div><div className="text-xs text-forest-2">Total</div><div className="font-display text-xl font-bold text-forest">{total} / {max}</div></div>
          <div><div className="text-xs text-forest-2">Percentage</div><div className="font-display text-xl font-bold text-forest">{pct}%</div></div>
          <div><div className="text-xs text-forest-2">Grade</div><div className="font-display text-2xl font-bold text-forest">{grade}</div></div>
        </div>
      </div>
    </div>
  );
}
