import { NextResponse } from "next/server";
import {
  deleteAllUserSessions,
  hashPassword,
  hashToken,
  validatePasswordPolicy,
} from "@/lib/auth";
import { getDb } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    ensureSeeded();
    const body = (await req.json()) as {
      token?: string;
      password?: string;
      confirmPassword?: string;
    };

    const rawToken = (body.token ?? "").trim();
    const password = body.password ?? "";
    const confirmPassword = body.confirmPassword ?? "";

    if (!rawToken || !password || !confirmPassword) {
      return NextResponse.json(
        { error: "Token, kata sandi baru, dan konfirmasi kata sandi wajib diisi." },
        { status: 400 }
      );
    }

    const pwdErr = validatePasswordPolicy(password);
    if (pwdErr) {
      return NextResponse.json({ error: pwdErr }, { status: 400 });
    }
    if (password !== confirmPassword) {
      return NextResponse.json(
        { error: "Konfirmasi kata sandi tidak cocok." },
        { status: 400 }
      );
    }

    const db = getDb();
    const row = db
      .prepare(
        `SELECT id, user_id, expires_at, used_at
         FROM password_reset_tokens
         WHERE token_hash = ?`
      )
      .get(hashToken(rawToken)) as
      | { id: string; user_id: string; expires_at: string; used_at: string | null }
      | undefined;

    if (!row || row.used_at || new Date(row.expires_at).getTime() <= Date.now()) {
      return NextResponse.json(
        { error: "Tautan atur ulang kata sandi tidak valid atau sudah kedaluwarsa." },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();
    db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(
      hashPassword(password),
      row.user_id
    );
    db.prepare("UPDATE password_reset_tokens SET used_at = ? WHERE id = ?").run(now, row.id);
    deleteAllUserSessions(row.user_id);

    return NextResponse.json({
      ok: true,
      message: "Kata sandi berhasil diperbarui. Silakan masuk dengan kata sandi baru.",
    });
  } catch (err) {
    console.error("Reset password error:", err);
    return NextResponse.json({ error: "Gagal mengatur ulang kata sandi." }, { status: 500 });
  }
}
