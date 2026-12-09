import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, isResponse } from "@/lib/auth";
import { getUsers, publicUser } from "@/lib/store";
export async function GET(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (isResponse(admin)) return admin;
  return NextResponse.json({ ok: true, users: (await getUsers()).map(publicUser) });
}
