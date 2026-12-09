// 数据层（三模式，优先级 D1 > Neon > 本地 JSON）：
//  1) Cloudflare 模式：运行在 Workers 且有 D1 绑定 DB 时，用 D1 的 kv 表
//     （key TEXT PRIMARY KEY, value TEXT 存 JSON 字符串）存各数据集合，
//     和 OFFCUT 一样免服务器、免绑卡。首次访问自动建表+种子。
//  2) 云端模式：环境变量 DATABASE_URL（或 POSTGRES_URL）存在时，用 Neon Postgres
//     的一张 kv 表（key text primary key, value jsonb）存各数据集合。
//     适用于 Vercel/Netlify 等 serverless 部署。
//  3) 本地模式：以上皆无时，存本地 data/*.json 文件（本地开发、
//     自有服务器 Docker 部署不变）。
// 上层 API 全部 await 本文件的异步函数，两种模式行为一致。
//
// 并发说明：集合按“整集合读写”处理；同一实例内用 per-key 锁串行化读写，
// 避免同进程并发互相覆盖。跨 serverless 实例的极端并发下仍是后写覆盖先写
// （last-write-wins），本店的询盘/订单量级可接受；量大后应改逐行表结构。
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import { products as seedProducts, type Product } from "@/data/products";
import { getD1, type D1Like } from "./cloudflare";

export type Role = "customer" | "admin";
export interface User {
  id: string; name: string; email: string; passwordHash: string;
  role: Role; disabled: boolean; country?: string; createdAt: string;
}
export interface Session {
  tokenHash: string; userId: string; createdAt: string; expiresAt: string;
  ip: string; userAgent: string;
}
export interface OrderItem {
  productId: string; name: string; oe: string; brand: string;
  qty: number; unitPriceUSD: number; image?: string;
}
export type OrderStatus = "pending" | "confirmed" | "shipped" | "completed" | "cancelled";
export interface Order {
  id: string; userId: string; customerName: string; customerEmail: string;
  country: string; message: string; items: OrderItem[];
  totalUSD: number; currency: string; status: OrderStatus; createdAt: string;
}
export interface Inquiry {
  id: string; createdAt: string; name: string; email: string; country: string;
  message: string; userId?: string; status: "new" | "processing" | "done";
  items: { id: string; name: string; oe: string; moq: string; qty: number }[];
}
export interface LogEntry {
  id: string; at: string; actorEmail: string; actorRole: string;
  action: string; detail: string; ip: string;
}

// ---------- 云端（Neon Postgres） ----------
const DATABASE_URL = process.env.DATABASE_URL || process.env.POSTGRES_URL || "";
export const usingCloudDb = Boolean(DATABASE_URL);

let sqlClient: NeonQueryFunction<false, false> | null = null;
let tableReady: Promise<void> | null = null;
function sql() {
  if (!sqlClient) sqlClient = neon(DATABASE_URL);
  return sqlClient;
}
function ensureTable(): Promise<void> {
  if (!tableReady) {
    tableReady = (async () => {
      await sql()`CREATE TABLE IF NOT EXISTS kv (
        key text PRIMARY KEY,
        value jsonb NOT NULL
      )`;
    })();
    // 建表失败时清掉缓存，下次请求重试（避免一次网络抖动永久失败）
    tableReady.catch(() => { tableReady = null; });
  }
  return tableReady;
}

// ---------- Cloudflare D1 ----------
let d1Ready: Promise<void> | null = null;
function ensureD1Tables(db: D1Like): Promise<void> {
  if (!d1Ready) {
    d1Ready = (async () => {
      await db.exec(
        "CREATE TABLE IF NOT EXISTS kv (key TEXT PRIMARY KEY, value TEXT NOT NULL);" +
        "CREATE TABLE IF NOT EXISTS assets (id TEXT PRIMARY KEY, mime TEXT NOT NULL, data TEXT NOT NULL, created_at TEXT NOT NULL);"
      );
    })();
    d1Ready.catch(() => { d1Ready = null; });
  }
  return d1Ready;
}
export { ensureD1Tables };

// 同一实例内 per-key 串行锁：整集合读-改-写在同进程不互相覆盖
const locks = new Map<string, Promise<unknown>>();
function withLock<T>(key: string, fn: () => Promise<T>): Promise<T> {
  const prev = locks.get(key) ?? Promise.resolve();
  const run = prev.then(fn, fn);
  locks.set(key, run.catch(() => undefined));
  return run;
}

// ---------- 本地 JSON 文件 ----------
const DATA_DIR = path.join(process.cwd(), "data");
function file(name: string) { return path.join(DATA_DIR, name); }
function readFileJson<T>(name: string, fallback: T): T {
  try {
    return JSON.parse(fs.readFileSync(file(name), "utf8")) as T;
  } catch { return fallback; }
}
function writeFileJson(name: string, data: unknown) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = file(name + ".tmp");
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
  fs.renameSync(tmp, file(name));
}

// ---------- 集合读写（双模式统一入口） ----------
// name 形如 "users.json"，云端 kv 的 key 用同一名字，方便对照迁移。
async function readCollection<T>(name: string, fallback: T): Promise<T> {
  const db = getD1();
  if (db) {
    return withLock(name, async () => {
      await ensureD1Tables(db);
      const row = await db.prepare("SELECT value FROM kv WHERE key = ?").bind(name).first<{ value: string }>();
      if (!row) return fallback;
      try { return JSON.parse(row.value) as T; } catch { return fallback; }
    });
  }
  if (!usingCloudDb) return readFileJson(name, fallback);
  return withLock(name, async () => {
    await ensureTable();
    const rows = await sql()`SELECT value FROM kv WHERE key = ${name}`;
    if (!rows.length) return fallback;
    return rows[0].value as T;
  });
}
async function writeCollection(name: string, data: unknown): Promise<void> {
  const db = getD1();
  if (db) {
    await withLock(name, async () => {
      await ensureD1Tables(db);
      await db.prepare(
        "INSERT INTO kv (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value"
      ).bind(name, JSON.stringify(data)).run();
    });
    return;
  }
  if (!usingCloudDb) { writeFileJson(name, data); return; }
  await withLock(name, async () => {
    await ensureTable();
    await sql()`
      INSERT INTO kv (key, value) VALUES (${name}, ${JSON.stringify(data)}::jsonb)
      ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`;
  });
}

// 密码哈希：新格式 PBKDF2-SHA256（Web Crypto，Node 与 Cloudflare Workers 都可用；
// Workers 上 node:crypto 的 scryptSync 不可靠且 CPU 开销大，故不用）。
// 格式 pbkdf2$迭代次数$盐hex$哈希hex，禁止明文存储。
// 旧格式 scrypt$盐$哈希（本地/Neon 旧数据）仍可校验（仅 Node 运行时）；
// 用户改一次密码后自动升级为新格式。Cloudflare 首次种子即用新格式。
const PBKDF2_ITERATIONS = 100_000;
const toHex = (buf: ArrayBuffer | Uint8Array) =>
  [...new Uint8Array(buf as ArrayBuffer)].map((b) => b.toString(16).padStart(2, "0")).join("");
const fromHex = (hex: string) =>
  new Uint8Array((hex.match(/.{2}/g) ?? []).map((h) => parseInt(h, 16)));
async function pbkdf2(password: string, salt: Uint8Array, iterations: number): Promise<string> {
  const key = await globalThis.crypto.subtle.importKey(
    "raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await globalThis.crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: salt as BufferSource, iterations }, key, 256);
  return toHex(bits);
}
export async function hashPassword(password: string): Promise<string> {
  const salt = globalThis.crypto.getRandomValues(new Uint8Array(16));
  const hash = await pbkdf2(password, salt, PBKDF2_ITERATIONS);
  return `pbkdf2$${PBKDF2_ITERATIONS}$${toHex(salt)}$${hash}`;
}
export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const parts = stored.split("$");
  if (parts[0] === "pbkdf2" && parts.length === 4) {
    const hash = await pbkdf2(password, fromHex(parts[2]), Number(parts[1]) || PBKDF2_ITERATIONS);
    // 恒定时间比较（长度相同才逐字比）
    if (hash.length !== parts[3].length) return false;
    let diff = 0;
    for (let i = 0; i < hash.length; i++) diff |= hash.charCodeAt(i) ^ parts[3].charCodeAt(i);
    return diff === 0;
  }
  if (parts[0] === "scrypt" && parts.length === 3) {
    try {
      const hash = crypto.scryptSync(password, parts[1], 64);
      const expected = Buffer.from(parts[2], "hex");
      return hash.length === expected.length && crypto.timingSafeEqual(hash, expected);
    } catch { return false; } // Workers 上 scrypt 不可用：旧哈希需在 Node 环境改密后迁移
  }
  return false;
}

// 预置账号（首次运行自动种子写入）
// ⚠️ 默认密码仅供演示，首次登录立即修改，上线前改管理员邮箱！
async function seedUsers(): Promise<User[]> {
  const now = new Date().toISOString();
  return [
    { id: "u-admin", name: "Admin", email: "admin@apex-auto.example",
      passwordHash: await hashPassword("Admin123456"), role: "admin", disabled: false, createdAt: now },
    { id: "u-demo", name: "Demo Customer", email: "demo@customer.example",
      passwordHash: await hashPassword("Demo123456"), role: "customer", disabled: false, createdAt: now },
  ];
}
export async function getUsers(): Promise<User[]> {
  let users = await readCollection<User[]>("users.json", []);
  if (!Array.isArray(users) || users.length === 0) {
    users = await seedUsers();
    await writeCollection("users.json", users);
  }
  return users;
}
export async function saveUsers(users: User[]) { await writeCollection("users.json", users); }

export async function getSessions(): Promise<Session[]> {
  return readCollection<Session[]>("sessions.json", []);
}
export async function saveSessions(s: Session[]) { await writeCollection("sessions.json", s); }

// 产品：存储中的产品为准（后台增删改/上下架持久化），首次从种子生成。
// 种子扩充合并：新种子产品按 id 补入；已有产品不覆盖（保留后台改动/上下架状态），
// 仅当已有种子产品缺 image 时补上种子示意图，后台已换的图不覆盖。
export async function getProducts(): Promise<Product[]> {
  let list = await readCollection<Product[]>("products.json", []);
  if (!Array.isArray(list) || list.length === 0) {
    list = seedProducts.map((p) => ({ ...p, published: true }));
    await writeCollection("products.json", list);
    return list;
  }
  let changed = false;
  const byId = new Map(list.map((p) => [p.id, p]));
  for (const seed of seedProducts) {
    const existing = byId.get(seed.id);
    if (!existing) { list.push({ ...seed, published: true }); changed = true; }
    else if (!existing.image && seed.image) { existing.image = seed.image; changed = true; }
  }
  if (changed) await writeCollection("products.json", list);
  return list;
}
// 订单明细补图：旧订单无 image 时按 productId 回查当前产品图（查不到留空，前台显示占位图）
export async function enrichOrderImages<T extends { items: OrderItem[] }>(orders: T[]): Promise<T[]> {
  const byId = new Map((await getProducts()).map((p) => [p.id, p.image]));
  return orders.map((o) => ({ ...o, items: o.items.map((i) =>
    i.image ? i : { ...i, image: byId.get(i.productId) ?? "" }) }));
}
export async function saveProducts(list: Product[]) { await writeCollection("products.json", list); }
export async function publishedProducts(): Promise<Product[]> {
  return (await getProducts()).filter((p) => p.published !== false);
}

export async function getOrders(): Promise<Order[]> {
  return readCollection<Order[]>("orders.json", []);
}
export async function saveOrders(list: Order[]) { await writeCollection("orders.json", list); }

export async function getInquiries(): Promise<Inquiry[]> {
  const list = await readCollection<Inquiry[]>("inquiries.json", []);
  return Array.isArray(list) ? list.map((i) => ({ ...i, status: i.status ?? "new" })) : [];
}
export async function saveInquiries(list: Inquiry[]) { await writeCollection("inquiries.json", list); }

export async function getLogs(): Promise<LogEntry[]> {
  return readCollection<LogEntry[]>("logs.json", []);
}
export async function addLog(actorEmail: string, actorRole: string, action: string, detail: string, ip = "") {
  const logs = await getLogs();
  logs.unshift({
    id: `log-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`,
    at: new Date().toISOString(), actorEmail, actorRole, action, detail, ip,
  });
  await writeCollection("logs.json", logs.slice(0, 2000));
}

export const publicUser = (u: User) => ({
  id: u.id, name: u.name, email: u.email, role: u.role,
  disabled: u.disabled, country: u.country ?? "", createdAt: u.createdAt,
});
