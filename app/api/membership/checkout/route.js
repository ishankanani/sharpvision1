import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req) {
  const session = getSession();
  if (!session || session.role !== "school_admin")
    return NextResponse.json({ error: "Only a school admin can buy a membership" }, { status: 403 });
  const { planId } = await req.json();
  const plan = await db.findById("plan", planId);
  if (!plan) return NextResponse.json({ error: "Plan not found" }, { status: 404 });

  const amountPaise = (plan.price || 0) * 100;
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) return NextResponse.json({ demo: true, planId, amount: plan.price, currency: "INR" });

  const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
  const r = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Basic ${auth}` },
    body: JSON.stringify({ amount: amountPaise, currency: "INR", receipt: `sv_${planId}_${Date.now()}`, notes: { planId, schoolId: session.schoolId } }),
  });
  if (!r.ok) return NextResponse.json({ error: "Could not create payment order" }, { status: 502 });
  const order = await r.json();
  return NextResponse.json({ demo: false, orderId: order.id, amount: order.amount, currency: order.currency, keyId, planId, planName: plan.name });
}
