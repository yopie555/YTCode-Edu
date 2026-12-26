import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { createSession, hashPassword, SESSION_COOKIE_NAME } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    ensureSeeded();
    const body = (await req.json()) as {
      name?: string;
      email?: string;
      password?: string;
      nim?: string;
      className?: string;
    };

    const name = (body.name ?? "").trim();
    const email = (body.email ?? "").trim().toLowerCase();
    const password = body.password ?? "";
    const nim = (body.nim ?? "").trim();
    const className = (body.className ?? "").trim().toUpperCase();

    if (!name || !email || !password || !nim || !className) {
      return NextResponse.json(
        { error: "Nama lengkap, NIM, kelas, email, dan password wajib diisi." },
        { status: 400 }
      );
    }
    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password minimal 6 karakter." },
        { status: 400 }
      );
    }

    const db = getDb();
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
    // Public registration always creates a student account; lecturer accounts are provisioned/seeded.
    db.prepare(
      `INSERT INTO users (id, name, email, password_hash, role, nim, class_name, created_at)
       VALUES (?, ?, ?, ?, 'student', ?, ?, ?)`
    ).run(id, name, email, hashPassword(password), nim, className, now);

    const { token, expiresAt } = createSession(id);
    const res = NextResponse.json(
      {
        user: {
          id,
          name,
          email,
          role: "student",
          nim,
          className,
        },
      },
      { status: 201 }
    );
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      expires: new Date(expiresAt),
    });
    return res;
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json({ error: "Gagal mendaftar akun." }, { status: 500 });
  }
}
