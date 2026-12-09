// 登录：POST /api/auth/login {email,password}（顾客与管理员共用）
import { NextRequest, NextResponse } from "next/server";
import { getUsers, verifyPassword, addLog, publicUser } from "@/lib/store";
import { createSession, setSessionCookie, clientIp } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");
  const user = (await getUsers()).find((u) => u.email === email);
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    await addLog(email || "-", "unknown", "login_failed", "Invalid email or password", clientIp(req));
    return NextResponse.json({ ok: false, error: "Invalid email or password" }, { status: 401 });
  }
  if (user.disabled) {
    await addLog(email, user.role, "login_blocked", "Disabled account tried to log in", clientIp(req));
    return NextResponse.json({ ok: false, error: "Account disabled, please contact us" }, { status: 403 });
  }
  await addLog(email, user.role, "login", `${user.role} logged in`, clientIp(req));
  const res = NextResponse.json({ ok: true, user: publicUser(user) });
  setSessionCookie(res, await createSession(user, req));
  return res;
}
