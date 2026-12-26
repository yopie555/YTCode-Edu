import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import {
  createSession,
  hashPassword,
  SESSION_COOKIE_NAME,
  validatePasswordPolicy,
} from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { ensureSeeded } from "@/lib/seed";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    ensureSeeded();
    const body = (await req.json()) as {
      name?: string;
      email?: string;
      password?: string;
      confirmPassword?: string;
      nim?: string;
      classCode?: string;
      website?: string;
    };

    if (body.website && body.website.trim().length > 0) {
      return NextResponse.json({ error: "Permintaan ditolak." }, { status: 400 });
    }

    const ip = getClientIp(req);
    const limit = checkRateLimit(`register:ip:${ip}`, 8, 900);
    if (!limit.allowed) {
      return NextResponse.json(
        {
          error: `Terlalu banyak percobaan pendaftaran. Coba lagi dalam ${limit.retryAfterSeconds} detik.`,
        },
        { status: 429 }
      );
    }

    const name = (body.name ?? "").trim();
    const email = (body.email ?? "").trim().toLowerCase();
    const password = body.password ?? "";
    const confirmPassword = body.confirmPassword ?? "";
    const nim = (body.nim ?? "").trim();
    const classCode = (body.classCode ?? "").trim().toUpperCase();

    if (!name || !email || !password || !confirmPassword || !nim || !classCode) {
      return NextResponse.json(
        {
          error:
            "Nama lengkap, NIM, kode kelas, email, kata sandi, dan konfirmasi kata sandi wajib diisi.",
        },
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
    const cls = db
      .prepare("SELECT id, name, require_approval FROM classes WHERE upper(code) = ?")
      .get(classCode) as { id: string; name: string; require_approval: number } | undefined;

    if (!cls) {
      return NextResponse.json(
        {
          error:
            "Kode kelas tidak ditemukan. Pastikan Anda memasukkan kode kelas resmi dari dosen pengampu.",
        },
        { status: 400 }
      );
    }

    const exists = db
      .prepare("SELECT id FROM users WHERE lower(email) = ? OR nim = ?")
      .get(email, nim) as { id: string } | undefined;

    if (exists) {
      return NextResponse.json(
        { error: "Email atau NIM sudah terdaftar." },
        { status: 409 }
      );
    }

    const id = randomUUID();
    const now = new Date().toISOString();
    const status = cls.require_approval ? "pending" : "active";

    db.prepare(
      `INSERT INTO users (id, name, email, password_hash, role, nim, class_name, status, class_id, email_verified, created_at)
       VALUES (?, ?, ?, ?, 'student', ?, ?, ?, ?, 1, ?)`
    ).run(id, name, email, hashPassword(password), nim, cls.name, status, cls.id, now);

    if (status === "pending") {
      return NextResponse.json(
        {
          pendingApproval: true,
          message: `Pendaftaran untuk kelas ${cls.name} berhasil dicatat dan sedang menunggu persetujuan dosen.`,
        },
        { status: 201 }
      );
    }

    const { token, expiresAt } = createSession(id);
    const res = NextResponse.json(
      {
        pendingApproval: false,
        user: {
          id,
          name,
          email,
          role: "student",
          nim,
          className: cls.name,
          classId: cls.id,
          status: "active",
        },
      },
      { status: 201 }
    );
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      expires: new Date(expiresAt),
    });
    return res;
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json({ error: "Gagal mendaftar akun." }, { status: 500 });
  }
}
