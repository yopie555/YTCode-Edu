import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getLecturerOverviewData } from "@/lib/progress";
import { ensureSeeded } from "@/lib/seed";

export const runtime = "nodejs";

export async function GET() {
  ensureSeeded();
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (user.role !== "lecturer" && user.role !== "superadmin") {
    return NextResponse.json({ error: "Akses khusus dosen." }, { status: 403 });
  }
  return NextResponse.json(getLecturerOverviewData(user));
}
