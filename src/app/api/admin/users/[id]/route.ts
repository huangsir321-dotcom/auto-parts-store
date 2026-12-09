// 用户管理：PATCH /api/admin/users/[id] {action:disable|enable|reset-password}
// 重置密码返回一次性临时密码；禁用/重置后该用户全部会话失效
import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { requireAdmin, isResponse, destroyUserSessions, clientIp } from "@/lib/auth";
import { getUsers, saveUsers, hashPassword, addLog, publicUser } from "@/lib/store";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin(req);
  if (isResponse(admin)) return admin;
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const action = String(body.action ?? "");
  const users = await getUsers();
  const target = users.find((u) => u.id === id);
  if (!target) return NextResponse.json({ ok: false, error: "User not found" }, { status: 404 });
  if (target.id === admin.id && action === "disable")
    return NextResponse.json({ ok: false, error: "Cannot disable yourself" }, { status: 400 });

  let tempPassword: string | undefined;
  if (action === "disable") target.disabled = true;
  else if (action === "enable") target.disabled = false;
  else if (action === "reset-password") {
    tempPassword = "Tmp-" + crypto.randomBytes(6).toString("hex");
    target.passwordHash = await hashPassword(tempPassword);
  } else return NextResponse.json({ ok: false, error: "Invalid action" }, { status: 400 });

  await saveUsers(users);
  if (action !== "enable") await destroyUserSessions(target.id);
  await addLog(admin.email, "admin", `user_${action}`, `User ${target.email}: ${action}`, clientIp(req));
  return NextResponse.json({ ok: true, user: publicUser(target), tempPassword });
}
