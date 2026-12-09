// 后台上传图片的存储层（四路兼容，自动识别运行环境，优先级 D1 > Netlify > Vercel > 本地）：
//  1) Cloudflare：存 D1 的 assets 表（base64，和 OFFCUT 一样免绑卡不用 R2），
//     URL 为 /uploads/<文件名>。D1 单行上限 2MB，base64 膨胀约 1/3，
//     故 Cloudflare 上单图限 1.4MB（上传接口按环境动态限制）。
//  2) Netlify：用 Netlify Blobs（@netlify/blobs）存，站内 URL 仍为
//     /uploads/<文件名>，由 /api/uploads/[file] 从 Blobs 读出对外提供。
//     Netlify 运行时会自动注入 Blobs 上下文，无需任何环境变量；
//     若上下文未注入，可手动填 NETLIFY_SITE_ID + NETLIFY_BLOBS_TOKEN 兜底。
//  3) Vercel：有 BLOB_READ_WRITE_TOKEN 时用 Vercel Blob，返回公开 https URL。
//  4) 本地/Docker：存 public/uploads/，URL 为 /uploads/<文件名>。
// 本地 dev（无 Netlify 上下文、无 Vercel token）自动走本地文件，不受影响。
import fs from "fs";
import path from "path";
import { getStore } from "@netlify/blobs";
import { put } from "@vercel/blob";
import { getD1 } from "./cloudflare";
import { ensureD1Tables } from "./store";

/** Cloudflare D1 模式下单图上限（base64 后须 < D1 单行 2MB） */
export const D1_MAX_IMAGE_BYTES = Math.floor(1.4 * 1024 * 1024);
export const isD1Runtime = () => getD1() !== null;

const STORE_NAME = "product-uploads";

/** 是否运行在 Netlify 上（构建/函数运行时会带这些变量；本地没有） */
export function isNetlifyRuntime(): boolean {
  return Boolean(
    process.env.NETLIFY_BLOBS_CONTEXT ||
      process.env.NETLIFY === "true" ||
      process.env.SITE_ID ||
      (process.env.NETLIFY_SITE_ID && process.env.NETLIFY_BLOBS_TOKEN)
  );
}

function netlifyStore() {
  const siteID = process.env.NETLIFY_SITE_ID;
  const token = process.env.NETLIFY_BLOBS_TOKEN;
  // 手动填了站点 ID + 令牌时显式传入（兜底）；否则用运行时自动注入的上下文
  if (siteID && token) return getStore({ name: STORE_NAME, siteID, token });
  return getStore(STORE_NAME);
}

/** 保存上传图片，返回可写进产品 image 字段的 URL */
export async function saveUploadedImage(
  filename: string,
  buf: Buffer,
  contentType: string
): Promise<string> {
  const db = getD1();
  if (db) {
    await ensureD1Tables(db);
    await db.prepare(
      "INSERT INTO assets (id, mime, data, created_at) VALUES (?, ?, ?, ?) " +
      "ON CONFLICT(id) DO UPDATE SET mime = excluded.mime, data = excluded.data"
    ).bind(filename, contentType, buf.toString("base64"), new Date().toISOString()).run();
    return `/uploads/${filename}`;
  }
  if (isNetlifyRuntime()) {
    // Netlify Blobs：key 用文件名，读取时按文件名取；URL 保持站内 /uploads/...
    const store = netlifyStore();
    await store.set(filename, buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer, {
      metadata: { contentType },
    });
    return `/uploads/${filename}`;
  }
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(`uploads/${filename}`, buf, {
      access: "public",
      contentType,
      token: process.env.BLOB_READ_WRITE_TOKEN,
    });
    return blob.url;
  }
  const dir = path.join(process.cwd(), "public", "uploads");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, filename), buf);
  return `/uploads/${filename}`;
}

/** 读取上传图片（供 /api/uploads/[file] 对外提供）；找不到返回 null */
export async function readUploadedImage(filename: string): Promise<Buffer | null> {
  const db = getD1();
  if (db) {
    try {
      await ensureD1Tables(db);
      const row = await db.prepare("SELECT data FROM assets WHERE id = ?")
        .bind(filename).first<{ data: string }>();
      if (row) return Buffer.from(row.data, "base64");
    } catch { /* D1 异常时继续尝试本地文件 */ }
  }
  if (isNetlifyRuntime()) {
    try {
      const data = await netlifyStore().get(filename, { type: "arrayBuffer" });
      if (data) return Buffer.from(data);
    } catch {
      // Blobs 上下文异常时继续尝试本地文件（本地 dev 回退），都不行再 404
    }
  }
  const full = path.join(process.cwd(), "public", "uploads", filename);
  if (fs.existsSync(full)) return fs.readFileSync(full);
  return null;
}
