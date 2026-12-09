// 上传图片服务：GET /uploads/<文件名>（next.config.mjs 把 /uploads/* 重写到这里）
// Netlify 上从 Netlify Blobs 读，本地/Docker 从 public/uploads/ 读（见 src/lib/uploads.ts）。
// 本地经接口读的原因：Next 生产模式对 public/ 做启动时缓存，新上传文件直达会 404。
import { NextRequest, NextResponse } from "next/server";
import { readUploadedImage } from "@/lib/uploads";

const MIME: Record<string, string> = {
  jpg: "image/jpeg", png: "image/png", webp: "image/webp", svg: "image/svg+xml",
};
export async function GET(_req: NextRequest, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  // 只允许随机文件名格式，防路径穿越
  if (!/^[A-Za-z0-9._-]+$/.test(file) || file.includes(".."))
    return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });
  const ext = (file.split(".").pop() ?? "").toLowerCase();
  if (!MIME[ext]) return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });
  const buf = await readUploadedImage(file);
  if (!buf)
    return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });
  return new NextResponse(new Uint8Array(buf), {
    headers: { "Content-Type": MIME[ext], "Cache-Control": "public, max-age=86400" },
  });
}
