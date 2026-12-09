// 顾客下单与我的订单：POST/GET /api/orders（需登录，只能看自己的）
import { NextRequest, NextResponse } from "next/server";
import { currentUser, unauthorized, clientIp } from "@/lib/auth";
import { getOrders, saveOrders, publishedProducts, addLog, type Order } from "@/lib/store";

export async function GET(req: NextRequest) {
  const user = await currentUser(req);
  if (!user) return unauthorized();
  const orders = (await getOrders()).filter((o) => o.userId === user.id);
  return NextResponse.json({ ok: true, orders });
}

export async function POST(req: NextRequest) {
  const user = await currentUser(req);
  if (!user) return unauthorized();
  const body = await req.json().catch(() => ({}));
  const rawItems = Array.isArray(body.items) ? body.items : [];
  if (rawItems.length === 0)
    return NextResponse.json({ ok: false, error: "Order items are empty" }, { status: 400 });
  // 价格以服务端产品数据为准，不信任前端传价
  const catalog = await publishedProducts();
  const items = [];
  for (const raw of rawItems) {
    const p = catalog.find((x) => x.id === String(raw.id ?? raw.productId ?? ""));
    if (!p) return NextResponse.json({ ok: false, error: `Product not available: ${raw.id ?? ""}` }, { status: 400 });
    const qty = Math.max(1, Math.min(100000, Number(raw.qty) || 1));
    items.push({ productId: p.id, name: p.name, oe: p.oe, brand: p.brand, qty, unitPriceUSD: p.priceUSD, image: p.image ?? "" });
  }
  const orders = await getOrders();
  const now = new Date();
  const seq = String(orders.length + 1).padStart(4, "0");
  const order: Order = {
    id: `ORD-${now.toISOString().slice(0, 10).replace(/-/g, "")}-${seq}`,
    userId: user.id, customerName: user.name, customerEmail: user.email,
    country: String(body.country ?? user.country ?? "").trim(),
    message: String(body.message ?? "").trim(),
    items,
    totalUSD: Math.round(items.reduce((s, i) => s + i.qty * i.unitPriceUSD, 0) * 100) / 100,
    currency: String(body.currency ?? "USD").slice(0, 3).toUpperCase(),
    status: "pending", createdAt: now.toISOString(),
  };
  orders.unshift(order); await saveOrders(orders);
  await addLog(user.email, user.role, "order_create", `Order ${order.id} total $${order.totalUSD}`, clientIp(req));
  return NextResponse.json({ ok: true, order });
}
