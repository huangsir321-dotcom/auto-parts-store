import { NextRequest, NextResponse } from "next/server";
import { currentUser, destroySession, clearSessionCookie, clientIp } from "@/lib/auth";
import { addLog } from "@/lib/store";
export async function POST(req: NextRequest) {
  const user = await currentUser(req);
  await destroySession(req);
  if (user) await addLog(user.email, user.role, "logout", "Logged out", clientIp(req));
  const res = NextResponse.json({ ok: true });
  clearSessionCookie(res);
  return res;
}
