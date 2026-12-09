// 询盘状态：PATCH /api/admin/inquiries/[id] {status:new|processing|done}
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, isResponse, clientIp } from "@/lib/auth";
import { getInquiries, saveInquiries, addLog } from "@/lib/store";
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin(req);
  if (isResponse(admin)) return admin;
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const status = String(body.status ?? "");
  if (!["new", "processing", "done"].includes(status))
    return NextResponse.json({ ok: false, error: "Invalid status" }, { status: 400 });
  const list = await getInquiries();
  const target = list.find((i) => i.id === id);
  if (!target) return NextResponse.json({ ok: false, error: "Inquiry not found" }, { status: 404 });
  target.status = status as typeof target.status;
  await saveInquiries(list);
  await addLog(admin.email, "admin", "inquiry_status", `Inquiry ${id} -> ${status}`, clientIp(req));
  return NextResponse.json({ ok: true, inquiry: target });
}
