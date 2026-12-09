// 顾客中心数据：GET /api/account/overview（我的订单/询盘/登录记录）
import { NextRequest, NextResponse } from "next/server";
import { currentUser, unauthorized } from "@/lib/auth";
import { getOrders, getInquiries, getLogs, publicUser, enrichOrderImages } from "@/lib/store";

export async function GET(req: NextRequest) {
  const user = await currentUser(req);
  if (!user) return unauthorized();
  return NextResponse.json({
    ok: true, user: publicUser(user),
    orders: await enrichOrderImages((await getOrders()).filter((o) => o.userId === user.id)),
    inquiries: (await getInquiries()).filter((i) => i.userId === user.id || i.email === user.email),
    loginLogs: (await getLogs()).filter((l) => l.actorEmail === user.email &&
      ["login", "logout", "register", "change_password"].includes(l.action)).slice(0, 30),
  });
}
