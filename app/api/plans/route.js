import { NextResponse } from "next/server";
import { db, ser } from "@/lib/db";
import { getSession } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const s = getSession();
  if (!s) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const plans = await db.findMany("plan", {}, { orderBy: { price: "asc" } });
  return NextResponse.json({ plans: ser(plans) });
}

export async function POST(req) {
  const s = getSession();
  if (!s || s.role !== "super") return NextResponse.json({ error: "Super admin only" }, { status: 403 });
  const { name, price, cycle, features } = await req.json();
  if (!name) return NextResponse.json({ error: "Name required" }, { status: 400 });
  const plan = await db.insert("plan", { name, price: price || 0, cycle: cycle || "monthly", features: features || [] });
  return NextResponse.json({ ok: true, plan: ser(plan) }, { status: 201 });
}

export async function PATCH(req) {
  const s = getSession();
  if (!s || s.role !== "super") return NextResponse.json({ error: "Super admin only" }, { status: 403 });
  const { planId, price, cycle, features } = await req.json();
  const update = {};
  if (price != null) update.price = price;
  if (cycle) update.cycle = cycle;
  if (Array.isArray(features)) update.features = features;
  const plan = await db.updateById("plan", planId, update);
  if (!plan) return NextResponse.json({ error: "Plan not found" }, { status: 404 });
  return NextResponse.json({ ok: true, plan: ser(plan) });
}
