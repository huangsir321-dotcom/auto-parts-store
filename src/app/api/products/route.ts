// 前台产品列表：GET /api/products 只返回已上架产品（后台上下架实时生效）
import { NextResponse } from "next/server";
import { publishedProducts } from "@/lib/store";
export const dynamic = "force-dynamic";
export async function GET() {
  return NextResponse.json({ ok: true, products: await publishedProducts() });
}
