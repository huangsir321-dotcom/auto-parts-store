// 询价提交 API：POST /api/inquiry
// 当前用文件存储 data/inquiries.json，后续可换数据库（Prisma/MySQL 等）
import { NextRequest, NextResponse } from "next/server";
import { site, whatsappLinks } from "@/data/site";
import { getInquiries, saveInquiries, addLog, type Inquiry } from "@/lib/store";
import { currentUser, clientIp } from "@/lib/auth";

interface InquiryItem { id: string; name: string; oe: string; moq: string; qty: number; }

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }
  const name = String(body.name ?? "").trim();
  const email = String(body.email ?? "").trim();
  const country = String(body.country ?? "").trim();
  const message = String(body.message ?? "").trim();
  const items = Array.isArray(body.items) ? (body.items as InquiryItem[]) : [];

  // 服务端校验
  if (!name) return NextResponse.json({ ok: false, error: "Name is required" }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return NextResponse.json({ ok: false, error: "Valid email is required" }, { status: 400 });
  if (items.length === 0)
    return NextResponse.json({ ok: false, error: "Inquiry list is empty" }, { status: 400 });

  const user = await currentUser(req);
  const inquiry: Inquiry = {
    id: `INQ-${Date.now()}`,
    createdAt: new Date().toISOString(),
    name, email, country, message,
    userId: user?.id, status: "new",
    items: items.map((i) => ({ id: i.id, name: i.name, oe: i.oe, moq: i.moq, qty: Number(i.qty) || 1 })),
  };
  // 写入文件存储（本地/自有服务器可用；Vercel 等无状态平台请换数据库）
  try {
    const list = await getInquiries();
    list.unshift(inquiry);
    await saveInquiries(list);
  } catch (e) {
    console.error("Failed to save inquiry", e);
    return NextResponse.json({ ok: false, error: "Failed to save inquiry" }, { status: 500 });
  }
  await addLog(email, user?.role ?? "guest", "inquiry_create", `Inquiry ${inquiry.id}`, clientIp(req));

  const lines = inquiry.items.map((i) => `- ${i.name} (OE ${i.oe}) x${i.qty}`).join("\n");
  // 双 WhatsApp：返回两个号码的跳转链接
  const whatsappUrls = whatsappLinks(
    `Hello, I want to ask about auto parts:\n${lines}\nName: ${name}\nCountry: ${country || "-"}\n${message}`);
  // whatsappUrl 兼容旧前端：取第一个号码的链接
  return NextResponse.json({
    ok: true, id: inquiry.id, whatsappUrls,
    whatsappUrl: whatsappUrls[0]?.url ?? "", contact: site.email,
  });
}
