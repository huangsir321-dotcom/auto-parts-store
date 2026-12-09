// 后台图片上传：POST /api/admin/upload（仅管理员，multipart form-data，字段名 file）
// 支持 jpg/png/webp/svg，限 5MB（Cloudflare D1 模式限 1.4MB，见 uploads.ts）；校验扩展名+MIME+文件头（svg 查内容并拒绝脚本），
// 随机文件名防冲突。
// 存储四路兼容（见 src/lib/uploads.ts）：Cloudflare 上存 D1 assets 表，Netlify 上用 Netlify Blobs，
// Vercel 上用 Vercel Blob，本地/Docker 存 public/uploads/。
import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, isResponse, clientIp } from "@/lib/auth";
import { addLog } from "@/lib/store";
import { saveUploadedImage, isD1Runtime, D1_MAX_IMAGE_BYTES } from "@/lib/uploads";

const MAX_BYTES = 5 * 1024 * 1024;
const TYPES: Record<string, string[]> = {
  jpg: ["image/jpeg"], jpeg: ["image/jpeg"], png: ["image/png"],
  webp: ["image/webp"], svg: ["image/svg+xml"],
};
// 文件头魔数校验（防改扩展名冒充）
function magicOk(ext: string, buf: Buffer): boolean {
  if (ext === "jpg" || ext === "jpeg") return buf[0] === 0xff && buf[1] === 0xd8;
  if (ext === "png") return buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  if (ext === "webp") return buf.subarray(0, 4).toString() === "RIFF" && buf.subarray(8, 12).toString() === "WEBP";
  if (ext === "svg") {
    const text = buf.toString("utf8");
    return /<svg[\s>]/i.test(text) && !/<script|on\w+\s*=|javascript:/i.test(text);
  }
  return false;
}

export async function POST(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (isResponse(admin)) return admin;
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File))
    return NextResponse.json({ ok: false, error: "Missing file field" }, { status: 400 });
  const ext = (file.name.split(".").pop() ?? "").toLowerCase();
  if (!TYPES[ext] || !TYPES[ext].includes(file.type))
    return NextResponse.json({ ok: false, error: "Only jpg/png/webp/svg images are allowed" }, { status: 400 });
  const maxBytes = isD1Runtime() ? D1_MAX_IMAGE_BYTES : MAX_BYTES;
  if (file.size === 0 || file.size > maxBytes)
    return NextResponse.json({ ok: false, error:
      `Image must be between 1 byte and ${isD1Runtime() ? "1.4MB on Cloudflare (D1 limit), please compress the image first" : "5MB"}` },
      { status: 400 });
  const buf = Buffer.from(await file.arrayBuffer());
  if (!magicOk(ext, buf))
    return NextResponse.json({ ok: false, error: "File content does not match image type" }, { status: 400 });
  const filename = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}.${ext === "jpeg" ? "jpg" : ext}`;
  const url = await saveUploadedImage(filename, buf, file.type);
  await addLog(admin.email, "admin", "product_image_upload",
    `Uploaded product image ${url} (${Math.round(file.size / 1024)}KB, original: ${file.name})`, clientIp(req));
  return NextResponse.json({ ok: true, url });
}
