// 订单 PDF 下载：GET /api/orders/[id]/pdf（管理员或订单本人）
import { NextRequest, NextResponse } from "next/server";
import { currentUser, unauthorized, forbidden } from "@/lib/auth";
import { getOrders } from "@/lib/store";
import { orderPdf } from "@/lib/pdf";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await currentUser(req);
  if (!user) return unauthorized();
  const { id } = await params;
  const order = (await getOrders()).find((o) => o.id === id);
  if (!order) return NextResponse.json({ ok: false, error: "Order not found" }, { status: 404 });
  if (user.role !== "admin" && order.userId !== user.id) return forbidden();
  const pdf = orderPdf(order);
  return new NextResponse(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${order.id}.pdf"`,
    },
  });
}
