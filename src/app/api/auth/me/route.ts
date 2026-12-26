import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";

export const runtime = "nodejs";

export async function GET() {
  ensureSeeded();
  const user = await getCurrentUser();
  return NextResponse.json({ user });
}
