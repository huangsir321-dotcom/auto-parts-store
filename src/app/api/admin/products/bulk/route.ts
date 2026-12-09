// 批量上下架：POST /api/admin/products/bulk {ids:[], published:boolean}
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, isResponse, clientIp } from "@/lib/auth";
import { getProducts, saveProducts, addLog } from "@/lib/store";
export async function POST(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (isResponse(admin)) return admin;
  const body = await req.json().catch(() => ({}));
  const ids = Array.isArray(body.ids) ? body.ids.map(String) : [];
  const published = Boolean(body.published);
  const list = (await getProducts()).map((p) => ids.includes(p.id) ? { ...p, published } : p);
  await saveProducts(list);
  await addLog(admin.email, "admin", published ? "product_bulk_publish" : "product_bulk_unpublish",
    `${ids.length} products ${published ? "published" : "unpublished"}`, clientIp(req));
  return NextResponse.json({ ok: true, count: ids.length });
}
