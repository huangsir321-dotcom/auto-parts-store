// 订单状态：PATCH /api/admin/orders/[id] {status}
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, isResponse, clientIp } from "@/lib/auth";
import { getOrders, saveOrders, addLog, type OrderStatus } from "@/lib/store";
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin(req);
  if (isResponse(admin)) return admin;
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const status = String(body.status ?? "") as OrderStatus;
  if (!["pending", "confirmed", "shipped", "completed", "cancelled"].includes(status))
    return NextResponse.json({ ok: false, error: "Invalid status" }, { status: 400 });
  const list = await getOrders();
  const target = list.find((o) => o.id === id);
  if (!target) return NextResponse.json({ ok: false, error: "Order not found" }, { status: 404 });
  target.status = status; await saveOrders(list);
  await addLog(admin.email, "admin", "order_status", `Order ${id} -> ${status}`, clientIp(req));
  return NextResponse.json({ ok: true, order: target });
}
