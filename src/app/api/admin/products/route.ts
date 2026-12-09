// 商品管理：GET 全部产品（含下架）/ POST 新增
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, isResponse, clientIp } from "@/lib/auth";
import { getProducts, saveProducts, addLog } from "@/lib/store";
import { sanitizeProduct } from "@/lib/productInput";

export async function GET(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (isResponse(admin)) return admin;
  return NextResponse.json({ ok: true, products: await getProducts() });
}

export async function POST(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (isResponse(admin)) return admin;
  const body = await req.json().catch(() => ({}));
  const product = sanitizeProduct(body);
  if (typeof product === "string")
    return NextResponse.json({ ok: false, error: product }, { status: 400 });
  const list = await getProducts();
  list.unshift(product); await saveProducts(list);
  await addLog(admin.email, "admin", "product_create", `Created product ${product.name} (${product.oe})`, clientIp(req));
  return NextResponse.json({ ok: true, product });
}
