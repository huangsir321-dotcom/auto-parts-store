import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, isResponse } from "@/lib/auth";
import { getInquiries } from "@/lib/store";
export async function GET(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (isResponse(admin)) return admin;
  return NextResponse.json({ ok: true, inquiries: await getInquiries() });
}
