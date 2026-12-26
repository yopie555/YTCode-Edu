import { NextResponse } from "next/server";
import {
  getCurrentUser,
  hashPassword,
  validatePasswordPolicy,
  verifyPassword,
} from "@/lib/auth";
import { getDb } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";

export const runtime = "nodejs";

export async function PATCH(req: Request) {
  ensureSeeded();
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      name?: string;
      currentPassword?: string;
      newPassword?: string;
      confirmPassword?: string;
    };

    const db = getDb();
    const updates: string[] = [];
    const values: Array<string> = [];

    if (typeof body.name === "string" && body.name.trim().length > 0) {
      updates.push("name = ?");
      values.push(body.name.trim());
    }

    if (body.newPassword) {
      if (!body.currentPassword) {
        return NextResponse.json(
          { error: "Masukkan kata sandi saat ini untuk mengganti kata sandi." },
          { status: 400 }
        );
      }
      const row = db
        .prepare("SELECT password_hash FROM users WHERE id = ?")
        .get(user.id) as { password_hash: string } | undefined;

      if (!row || !verifyPassword(body.currentPassword, row.password_hash)) {
        return NextResponse.json(
          { error: "Kata sandi saat ini tidak sesuai." },
          { status: 400 }
        );
      }
      const pwdErr = validatePasswordPolicy(body.newPassword);
      if (pwdErr) {
        return NextResponse.json({ error: pwdErr }, { status: 400 });
      }
      if (body.newPassword !== body.confirmPassword) {
        return NextResponse.json(
          { error: "Konfirmasi kata sandi baru tidak cocok." },
          { status: 400 }
        );
      }
      updates.push("password_hash = ?");
      values.push(hashPassword(body.newPassword));
    }

    if (updates.length === 0) {
      return NextResponse.json({ error: "Tidak ada perubahan yang dikirim." }, { status: 400 });
    }

    values.push(user.id);
    db.prepare(`UPDATE users SET ${updates.join(", ")} WHERE id = ?`).run(...values);

    return NextResponse.json({ ok: true, message: "Profil berhasil diperbarui." });
  } catch (err) {
    console.error("Profile update error:", err);
    return NextResponse.json({ error: "Gagal memperbarui profil." }, { status: 500 });
  }
}
