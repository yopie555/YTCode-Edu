import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getSuperadminDirectoryData } from "@/lib/admin";
import {
  createPasswordResetToken,
  deleteAllUserSessions,
  getCurrentUser,
  hashPassword,
  validatePasswordPolicy,
} from "@/lib/auth";
import { getDb } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";

export const runtime = "nodejs";

export async function GET() {
  ensureSeeded();
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (user.role !== "superadmin") {
    return NextResponse.json({ error: "Akses khusus superadmin." }, { status: 403 });
  }

  return NextResponse.json(getSuperadminDirectoryData());
}

export async function POST(req: Request) {
  ensureSeeded();
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (user.role !== "superadmin") {
    return NextResponse.json({ error: "Akses khusus superadmin." }, { status: 403 });
  }

  try {
    const body = (await req.json()) as {
      action?: string;
      name?: string;
      email?: string;
      password?: string;
      nim?: string;
      classId?: string;
      userId?: string;
      status?: "active" | "pending" | "rejected" | "removed";
    };

    const db = getDb();
    const now = new Date().toISOString();

    switch (body.action) {
      case "create_lecturer": {
        const name = (body.name ?? "").trim();
        const email = (body.email ?? "").trim().toLowerCase();
        const password = body.password ?? "";

        if (name.length < 2) {
          return NextResponse.json({ error: "Nama lengkap dosen wajib diisi." }, { status: 400 });
        }
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          return NextResponse.json({ error: "Format email dosen tidak valid." }, { status: 400 });
        }
        const pwdErr = validatePasswordPolicy(password);
        if (pwdErr) {
          return NextResponse.json({ error: pwdErr }, { status: 400 });
        }

        const existing = db
          .prepare("SELECT id FROM users WHERE lower(email) = ?")
          .get(email);
        if (existing) {
          return NextResponse.json({ error: "Email sudah terdaftar di sistem." }, { status: 409 });
        }

        const id = randomUUID();
        db.prepare(
          `INSERT INTO users (id, name, email, password_hash, role, nim, class_name, status, class_id, email_verified, created_at)
           VALUES (?, ?, ?, ?, 'lecturer', NULL, NULL, 'active', NULL, 1, ?)`
        ).run(id, name, email, hashPassword(password), now);

        return NextResponse.json(
          {
            ok: true,
            createdUser: { id, name, email, role: "lecturer" },
            directory: getSuperadminDirectoryData(),
          },
          { status: 201 }
        );
      }

      case "create_student": {
        const name = (body.name ?? "").trim();
        const email = (body.email ?? "").trim().toLowerCase();
        const nim = (body.nim ?? "").trim();
        const password = body.password ?? "";
        const classId = (body.classId ?? "").trim();

        if (name.length < 2) {
          return NextResponse.json({ error: "Nama lengkap mahasiswa wajib diisi." }, { status: 400 });
        }
        if (!nim || nim.length < 4) {
          return NextResponse.json({ error: "NIM mahasiswa minimal 4 karakter." }, { status: 400 });
        }
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          return NextResponse.json({ error: "Format email mahasiswa tidak valid." }, { status: 400 });
        }
        const pwdErr = validatePasswordPolicy(password);
        if (pwdErr) {
          return NextResponse.json({ error: pwdErr }, { status: 400 });
        }

        let resolvedClassId: string | null = null;
        let resolvedClassName: string | null = null;
        if (classId) {
          const cls = db
            .prepare("SELECT id, name FROM classes WHERE id = ?")
            .get(classId) as { id: string; name: string } | undefined;
          if (!cls) {
            return NextResponse.json({ error: "Kelas yang dipilih tidak ditemukan." }, { status: 400 });
          }
          resolvedClassId = cls.id;
          resolvedClassName = cls.name;
        }

        const dupEmail = db
          .prepare("SELECT id FROM users WHERE lower(email) = ?")
          .get(email);
        if (dupEmail) {
          return NextResponse.json({ error: "Email sudah terdaftar di sistem." }, { status: 409 });
        }

        const dupNim = db
          .prepare(
            "SELECT id FROM users WHERE nim = ? AND role = 'student' AND status IN ('active', 'pending')"
          )
          .get(nim);
        if (dupNim) {
          return NextResponse.json({ error: "NIM sudah terdaftar untuk mahasiswa aktif/pending." }, { status: 409 });
        }

        const id = randomUUID();
        db.prepare(
          `INSERT INTO users (id, name, email, password_hash, role, nim, class_name, status, class_id, email_verified, created_at)
           VALUES (?, ?, ?, ?, 'student', ?, ?, 'active', ?, 1, ?)`
        ).run(id, name, email, hashPassword(password), nim, resolvedClassName, resolvedClassId, now);

        return NextResponse.json(
          {
            ok: true,
            createdUser: {
              id,
              name,
              email,
              nim,
              className: resolvedClassName,
              role: "student",
            },
            directory: getSuperadminDirectoryData(),
          },
          { status: 201 }
        );
      }

      case "set_status": {
        const targetId = (body.userId ?? "").trim();
        const nextStatus = body.status;
        if (
          !targetId ||
          !nextStatus ||
          !["active", "pending", "rejected", "removed"].includes(nextStatus)
        ) {
          return NextResponse.json({ error: "Parameter status tidak valid." }, { status: 400 });
        }
        if (targetId === user.id) {
          return NextResponse.json(
            { error: "Tidak dapat mengubah status akun superadmin yang sedang login." },
            { status: 400 }
          );
        }

        const target = db
          .prepare("SELECT id, role FROM users WHERE id = ?")
          .get(targetId) as { id: string; role: string } | undefined;
        if (!target || (target.role !== "lecturer" && target.role !== "student")) {
          return NextResponse.json({ error: "Akun dosen atau mahasiswa tidak ditemukan." }, { status: 404 });
        }

        db.prepare("UPDATE users SET status = ? WHERE id = ?").run(nextStatus, targetId);
        if (nextStatus !== "active") {
          deleteAllUserSessions(targetId);
        }

        return NextResponse.json({ ok: true, directory: getSuperadminDirectoryData() });
      }

      case "generate_reset_link": {
        const targetId = (body.userId ?? "").trim();
        const target = db
          .prepare("SELECT id, name, email, role FROM users WHERE id = ? AND role IN ('lecturer', 'student')")
          .get(targetId) as { id: string; name: string; email: string; role: string } | undefined;
        if (!target) {
          return NextResponse.json({ error: "Pengguna tidak ditemukan." }, { status: 404 });
        }

        const { rawToken, expiresAt } = createPasswordResetToken(target.id);
        const origin = new URL(req.url).origin;
        return NextResponse.json({
          ok: true,
          resetUrl: `${origin}/reset-password?token=${rawToken}`,
          expiresAt,
          targetName: target.name,
        });
      }

      case "reset_progress": {
        const targetId = (body.userId ?? "").trim();
        const target = db
          .prepare("SELECT id, name, role FROM users WHERE id = ? AND role = 'student'")
          .get(targetId) as { id: string; name: string; role: string } | undefined;
        if (!target) {
          return NextResponse.json({ error: "Akun mahasiswa tidak ditemukan." }, { status: 404 });
        }

        db.exec("BEGIN");
        try {
          db.prepare("DELETE FROM step_progress WHERE user_id = ?").run(targetId);
          db.prepare("DELETE FROM step_drafts WHERE user_id = ?").run(targetId);
          db.prepare("DELETE FROM exam_attempts WHERE user_id = ?").run(targetId);
          db.prepare("DELETE FROM student_feedback WHERE student_id = ?").run(targetId);
          db.exec("COMMIT");
        } catch (txErr) {
          db.exec("ROLLBACK");
          throw txErr;
        }

        return NextResponse.json({
          ok: true,
          targetName: target.name,
          directory: getSuperadminDirectoryData(),
        });
      }

      default:
        return NextResponse.json({ error: "Aksi tidak dikenali." }, { status: 400 });
    }
  } catch (err) {
    console.error("Superadmin manage error:", err);
    return NextResponse.json({ error: "Gagal memproses permintaan superadmin." }, { status: 500 });
  }
}
