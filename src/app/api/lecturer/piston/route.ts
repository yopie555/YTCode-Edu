import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  getPistonBaseUrl,
  getPistonPackages,
  getPistonRuntimes,
  installPistonPackage,
} from "@/lib/piston";
import { ensureSeeded } from "@/lib/seed";

export const runtime = "nodejs";

export async function GET() {
  ensureSeeded();
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (user.role !== "lecturer" && user.role !== "superadmin") {
    return NextResponse.json({ error: "Akses khusus dosen." }, { status: 403 });
  }

  try {
    const [runtimes, packages] = await Promise.all([
      getPistonRuntimes(),
      getPistonPackages().catch(() => []),
    ]);
    return NextResponse.json({
      ok: true,
      url: getPistonBaseUrl(),
      runtimes,
      availableCount: packages.length,
      suggestedPackages: packages.filter((p) =>
        ["node", "python", "gcc", "java", "sqlite3"].includes(p.language)
      ),
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        url: getPistonBaseUrl(),
        error: err instanceof Error ? err.message : "Piston tidak terjangkau.",
      },
      { status: 502 }
    );
  }
}

export async function POST(req: Request) {
  ensureSeeded();
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (user.role !== "lecturer" && user.role !== "superadmin") {
    return NextResponse.json({ error: "Akses khusus dosen." }, { status: 403 });
  }

  try {
    const body = (await req.json()) as { language?: string; version?: string };
    const language = (body.language ?? "").trim();
    if (!language) {
      return NextResponse.json({ error: "Nama bahasa wajib diisi." }, { status: 400 });
    }
    let version = (body.version ?? "").trim();
    if (!version) {
      const pkgs = await getPistonPackages();
      const found = pkgs.find((p) => p.language === language);
      if (!found) {
        return NextResponse.json(
          { error: `Paket ${language} tidak ditemukan di indeks Piston.` },
          { status: 404 }
        );
      }
      version = found.language_version;
    }

    await installPistonPackage(language, version);
    const runtimes = await getPistonRuntimes();
    return NextResponse.json({ ok: true, runtimes });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memasang runtime." },
      { status: 500 }
    );
  }
}
