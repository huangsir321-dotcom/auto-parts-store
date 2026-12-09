// 商品编辑/上下架/删除：PUT/DELETE /api/admin/products/[id]
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, isResponse, clientIp } from "@/lib/auth";
import { getProducts, saveProducts, addLog } from "@/lib/store";
import { sanitizeProduct } from "@/lib/productInput";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin(req);
  if (isResponse(admin)) return admin;
  const { id } = await params;
  const list = await getProducts();
  const idx = list.findIndex((p) => p.id === id);
  if (idx < 0) return NextResponse.json({ ok: false, error: "Product not found" }, { status: 404 });
  const body = await req.json().catch(() => ({}));
  const updated = sanitizeProduct(body, list[idx]);
  if (typeof updated === "string")
    return NextResponse.json({ ok: false, error: updated }, { status: 400 });
  const wasPublished = list[idx].published !== false;
  const oldImage = list[idx].image ?? "";
  list[idx] = updated; await saveProducts(list);
  const action = wasPublished !== (updated.published !== false)
    ? (updated.published ? "product_publish" : "product_unpublish") : "product_update";
  await addLog(admin.email, "admin", action, `${action}: ${updated.name} (${updated.oe})`, clientIp(req));
  if ((oldImage ?? "") !== (updated.image ?? ""))
    await addLog(admin.email, "admin", "product_image_update",
      `Changed image of ${updated.name} (${updated.oe}) to ${updated.image || "(placeholder)"}`, clientIp(req));
  return NextResponse.json({ ok: true, product: updated });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin(req);
  if (isResponse(admin)) return admin;
  const { id } = await params;
  const list = await getProducts();
  const target = list.find((p) => p.id === id);
  if (!target) return NextResponse.json({ ok: false, error: "Product not found" }, { status: 404 });
  await saveProducts(list.filter((p) => p.id !== id));
  await addLog(admin.email, "admin", "product_delete", `Deleted product ${target.name} (${target.oe})`, clientIp(req));
  return NextResponse.json({ ok: true });
}
