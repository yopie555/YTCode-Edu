import { NextResponse } from "next/server";
import { createPasswordResetToken } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { sendResetEmail } from "@/lib/mailer";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { ensureSeeded } from "@/lib/seed";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    ensureSeeded();
    const ip = getClientIp(req);
    const limit = checkRateLimit(`forgot:ip:${ip}`, 5, 900);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: `Terlalu banyak permintaan. Coba lagi dalam ${limit.retryAfterSeconds} detik.` },
        { status: 429 }
      );
    }

    const body = (await req.json()) as { email?: string };
    const email = (body.email ?? "").trim().toLowerCase();
    if (!email) {
      return NextResponse.json({ error: "Email wajib diisi." }, { status: 400 });
    }

    const db = getDb();
    const user = db
      .prepare("SELECT id, name, email, status FROM users WHERE lower(email) = ?")
      .get(email) as { id: string; name: string; email: string; status: string } | undefined;

    if (user && user.status === "active") {
      const { rawToken } = createPasswordResetToken(user.id);
      const origin = new URL(req.url).origin;
      const resetUrl = `${origin}/reset-password?token=${rawToken}`;
      const mailRes = await sendResetEmail({
        to: user.email,
        name: user.name,
        resetUrl,
      });

      if (!mailRes.sent) {
        return NextResponse.json({
          ok: true,
          emailConfigured: false,
          message:
            "Layanan email otomatis belum dikonfigurasi pada server ini. Silakan minta tautan atur ulang kata sandi langsung ke dosen pengampu melalui Dashboard Dosen.",
        });
      }
    }

    return NextResponse.json({
      ok: true,
      emailConfigured: true,
      message:
        "Jika email terdaftar dan aktif, tautan pengaturan ulang kata sandi telah dikirim ke kotak masuk Anda.",
    });
  } catch (err) {
    console.error("Forgot password error:", err);
    return NextResponse.json({ error: "Gagal memproses permintaan." }, { status: 500 });
  }
}
