import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, isResponse } from "@/lib/auth";
import { getProducts, getInquiries, getOrders, getUsers } from "@/lib/store";
export async function GET(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (isResponse(admin)) return admin;
  const products = await getProducts(), orders = await getOrders(), inquiries = await getInquiries();
  return NextResponse.json({ ok: true, stats: {
    products: products.length,
    published: products.filter((p) => p.published !== false).length,
    inquiries: inquiries.length,
    newInquiries: inquiries.filter((i) => i.status === "new").length,
    orders: orders.length,
    pendingOrders: orders.filter((o) => o.status === "pending").length,
    users: (await getUsers()).length,
    revenueUSD: Math.round(orders.filter((o) => o.status !== "cancelled")
      .reduce((s, o) => s + o.totalUSD, 0) * 100) / 100,
  }});
}
