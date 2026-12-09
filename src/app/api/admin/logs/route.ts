import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, isResponse } from "@/lib/auth";
import { getLogs } from "@/lib/store";
export async function GET(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (isResponse(admin)) return admin;
  return NextResponse.json({ ok: true, logs: (await getLogs()).slice(0, 500) });
}
