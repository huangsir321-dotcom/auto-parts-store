// 会话认证：httpOnly cookie + 服务端 session 记录（存 token 的哈希；本地 data/sessions.json，云端 Neon kv 表）
// 改密码/禁用/重置密码时删除该用户全部 session，旧会话立即失效。
import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getSessions, saveSessions, getUsers, type User } from "./store";

export const SESSION_COOKIE = "session";
const SESSION_DAYS = 30;

export function clientIp(req: NextRequest): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
}

export async function createSession(user: User, req: NextRequest): Promise<string> {
  const token = crypto.randomBytes(32).toString("hex");
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  const now = Date.now();
  const sessions = (await getSessions()).filter((s) => new Date(s.expiresAt).getTime() > now);
  sessions.push({
    tokenHash, userId: user.id,
    createdAt: new Date(now).toISOString(),
    expiresAt: new Date(now + SESSION_DAYS * 86400_000).toISOString(),
    ip: clientIp(req), userAgent: req.headers.get("user-agent") ?? "",
  });
  await saveSessions(sessions);
  return token;
}

export function setSessionCookie(res: NextResponse, token: string) {
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true, sameSite: "lax", path: "/",
    maxAge: SESSION_DAYS * 86400,
    secure: process.env.NODE_ENV === "production" && process.env.COOKIE_SECURE === "1",
  });
}
export function clearSessionCookie(res: NextResponse) {
  res.cookies.set(SESSION_COOKIE, "", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 0 });
}

export async function currentUser(req: NextRequest): Promise<User | null> {
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  const session = (await getSessions()).find((s) => s.tokenHash === tokenHash);
  if (!session || new Date(session.expiresAt).getTime() < Date.now()) return null;
  const user = (await getUsers()).find((u) => u.id === session.userId);
  if (!user || user.disabled) return null;
  return user;
}

export async function destroySession(req: NextRequest) {
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  if (!token) return;
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  await saveSessions((await getSessions()).filter((s) => s.tokenHash !== tokenHash));
}

// 删除某用户全部会话（改密码/禁用/管理员重置密码后调用）
export async function destroyUserSessions(userId: string, exceptTokenHash?: string) {
  await saveSessions((await getSessions()).filter(
    (s) => s.userId !== userId || (exceptTokenHash && s.tokenHash === exceptTokenHash)));
}
export function tokenHashOf(req: NextRequest): string | undefined {
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  return token ? crypto.createHash("sha256").update(token).digest("hex") : undefined;
}

export const unauthorized = () =>
  NextResponse.json({ ok: false, error: "Login required" }, { status: 401 });
export const forbidden = () =>
  NextResponse.json({ ok: false, error: "Admin access required" }, { status: 403 });

// 后台 API 守卫：未登录 401，非管理员 403
export async function requireAdmin(req: NextRequest): Promise<User | NextResponse> {
  const user = await currentUser(req);
  if (!user) return unauthorized();
  if (user.role !== "admin") return forbidden();
  return user;
}
export const isResponse = (v: User | NextResponse): v is NextResponse => v instanceof NextResponse;
