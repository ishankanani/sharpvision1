import { NextResponse } from "next/server";
import { db, ser } from "@/lib/db";
import { getSession } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const session = getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  let filter;
  if (session.role === "super") filter = {};
  else if (["student", "parent"].includes(session.role)) filter = { studentId: session.linkedStudentId };
  else filter = { schoolId: session.schoolId };
  const fees = await db.findMany("fee", filter);
  const studentIds = [...new Set(fees.map((f) => f.studentId).filter(Boolean))];
  const students = studentIds.length ? await db.findMany("student", { id: { in: studentIds } }) : [];
  const smap = Object.fromEntries(students.map((s) => [s.id, s]));
  const shaped = fees.map((f) => ({
    _id: f.id, schoolId: f.schoolId, term: f.term, amount: f.amount, paid: f.paid, status: f.status,
    studentId: smap[f.studentId] ? { _id: f.studentId, name: smap[f.studentId].name, className: smap[f.studentId].className } : null,
  }));
  return NextResponse.json({ fees: shaped });
}

export async function PATCH(req) {
  const session = getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { feeId, payment } = await req.json();
  const fee = await db.findById("fee", feeId);
  if (!fee) return NextResponse.json({ error: "Fee not found" }, { status: 404 });

  const isAdmin = ["super", "school_admin"].includes(session.role);
  const isOwner = ["student", "parent"].includes(session.role) && String(fee.studentId) === String(session.linkedStudentId);
  if (!isAdmin && !isOwner) return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  if (session.role === "school_admin" && String(fee.schoolId) !== String(session.schoolId))
    return NextResponse.json({ error: "Not allowed" }, { status: 403 });

  const amt = Math.max(0, Math.min(fee.amount - fee.paid, Number(payment || 0)));
  if (amt <= 0) return NextResponse.json({ error: "Enter a valid amount" }, { status: 400 });
  const paid = fee.paid + amt;
  const status = paid >= fee.amount ? "paid" : paid > 0 ? "partial" : "due";
  const updated = await db.updateById("fee", fee.id, { paid, status });

  const student = await db.findById("student", fee.studentId);
  const receiptNo = "RC-" + Date.now().toString().slice(-9);
  const pay = await db.insert("payment", {
    schoolId: fee.schoolId, feeId: fee.id, studentId: fee.studentId,
    studentName: student?.name || "", className: student?.className || "", term: fee.term,
    amount: amt, total: fee.amount, balanceAfter: fee.amount - paid, receiptNo, takenBy: session.name,
  });
  return NextResponse.json({ ok: true, fee: ser(updated), paymentId: pay.id, receiptNo });
}
