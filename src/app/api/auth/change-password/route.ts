// 改密码：POST /api/auth/change-password {currentPassword,newPassword}
// 改后删除该用户其它全部会话（旧会话失效），当前会话保留
import { NextRequest, NextResponse } from "next/server";
import { currentUser, destroyUserSessions, tokenHashOf, unauthorized, clientIp } from "@/lib/auth";
import { getUsers, saveUsers, verifyPassword, hashPassword, addLog } from "@/lib/store";

export async function POST(req: NextRequest) {
  const user = await currentUser(req);
  if (!user) return unauthorized();
  const body = await req.json().catch(() => ({}));
  if (!(await verifyPassword(String(body.currentPassword ?? ""), user.passwordHash)))
    return NextResponse.json({ ok: false, error: "Current password is incorrect" }, { status: 400 });
  const next = String(body.newPassword ?? "");
  if (next.length < 8)
    return NextResponse.json({ ok: false, error: "New password must be at least 8 characters" }, { status: 400 });
  const users = await getUsers();
  const target = users.find((u) => u.id === user.id)!;
  target.passwordHash = await hashPassword(next);
  await saveUsers(users);
  await destroyUserSessions(user.id, tokenHashOf(req));
  await addLog(user.email, user.role, "change_password", "Password changed; other sessions revoked", clientIp(req));
  return NextResponse.json({ ok: true });
}
