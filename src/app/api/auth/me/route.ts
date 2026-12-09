import { NextRequest, NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { publicUser } from "@/lib/store";
export async function GET(req: NextRequest) {
  const user = await currentUser(req);
  return NextResponse.json({ ok: true, user: user ? publicUser(user) : null });
}
