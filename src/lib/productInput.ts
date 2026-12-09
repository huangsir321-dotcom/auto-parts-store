// 后台商品输入校验/清洗（新增与编辑共用）
import crypto from "crypto";
import { categories, type Product } from "@/data/products";

export function sanitizeProduct(body: Record<string, unknown>, base?: Product): Product | string {
  const name = String(body.name ?? base?.name ?? "").trim();
  const oe = String(body.oe ?? base?.oe ?? "").trim();
  const category = String(body.category ?? base?.category ?? "Braking");
  if (!name || !oe) return "Name and OE are required";
  if (!categories.some((c) => c.key === category)) return "Invalid category";
  const priceUSD = Number(body.priceUSD ?? base?.priceUSD ?? 0);
  if (!(priceUSD >= 0)) return "Invalid priceUSD";
  const brand = String(body.brand ?? base?.brand ?? "").trim();
  // 图片：站内路径（/products/ 示意图、/uploads/ 后台上传）或外部 http(s) 地址；空 = 前台显示品类占位图
  const image = String(body.image ?? base?.image ?? "").trim();
  if (image && (image.length > 500 || /[\s"'<>]/.test(image) ||
      !(/^(\/products\/|\/uploads\/|https?:\/\/)/.test(image))))
    return "Invalid image URL (use /products/..., /uploads/... or https://...)";
  return {
    id: base?.id ?? `p-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`,
    name, nameZh: String(body.nameZh ?? base?.nameZh ?? name).trim(),
    category: category as Product["category"], brand, oe,
    fitment: String(body.fitment ?? base?.fitment ?? "").trim(),
    year: String(body.year ?? base?.year ?? "").trim(),
    make: String(body.make ?? base?.make ?? brand).trim(),
    model: String(body.model ?? base?.model ?? "").trim(),
    moq: String(body.moq ?? base?.moq ?? "100 pcs").trim(),
    priceUSD, image, sample: body.sample === undefined ? base?.sample : Boolean(body.sample),
    published: body.published === undefined ? (base?.published ?? true) : Boolean(body.published),
  };
}

