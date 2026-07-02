import { NextResponse } from "next/server";
import crypto from "crypto";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { defaultRolePermissions } from "@/lib/features";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function activate(schoolId, plan) {
  await db.updateById("school", schoolId, {
    planId: plan.id, plan: plan.name, status: "active",
    renewsAt: new Date(Date.now() + (plan.cycle === "yearly" ? 365 : 30) * 864e5),
    rolePermissions: defaultRolePermissions(plan.features || []),
  });
}

export async function POST(req) {
  const session = getSession();
  if (!session || session.role !== "school_admin")
    return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  const body = await req.json();
  const plan = await db.findById("plan", body.planId);
  if (!plan) return NextResponse.json({ error: "Plan not found" }, { status: 404 });

  if (body.demo) { await activate(session.schoolId, plan); return NextResponse.json({ ok: true, demo: true }); }

  const secret = process.env.RAZORPAY_KEY_SECRET;
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;
  const expected = crypto.createHmac("sha256", secret).update(`${razorpay_order_id}|${razorpay_payment_id}`).digest("hex");
  if (expected !== razorpay_signature) return NextResponse.json({ error: "Payment verification failed" }, { status: 400 });

  await activate(session.schoolId, plan);
  return NextResponse.json({ ok: true });
}
