// 顾客注册：POST /api/auth/register {name,email,password,country?}
import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { getUsers, saveUsers, hashPassword, addLog, publicUser } from "@/lib/store";
import { createSession, setSessionCookie, clientIp } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const name = String(body.name ?? "").trim();
  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");
  const country = String(body.country ?? "").trim();
  if (!name) return NextResponse.json({ ok: false, error: "Name is required" }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return NextResponse.json({ ok: false, error: "Valid email is required" }, { status: 400 });
  if (password.length < 8)
    return NextResponse.json({ ok: false, error: "Password must be at least 8 characters" }, { status: 400 });
  const users = await getUsers();
  if (users.some((u) => u.email === email))
    return NextResponse.json({ ok: false, error: "Email already registered" }, { status: 409 });
  const user = {
    id: `u-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`,
    name, email, passwordHash: await hashPassword(password),
    role: "customer" as const, disabled: false, country,
    createdAt: new Date().toISOString(),
  };
  users.push(user); await saveUsers(users);
  await addLog(email, "customer", "register", `New customer registered: ${name}`, clientIp(req));
  const res = NextResponse.json({ ok: true, user: publicUser(user) });
  setSessionCookie(res, await createSession(user, req));
  return res;
}
