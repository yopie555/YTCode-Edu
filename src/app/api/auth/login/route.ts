import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { createSession, SESSION_COOKIE_NAME, verifyPassword } from "@/lib/auth";
import { checkRateLimit, getClientIp, resetRateLimit } from "@/lib/rate-limit";
import { ensureSeeded } from "@/lib/seed";
import type { UserRole } from "@/types/course";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    ensureSeeded();
    const body = (await req.json()) as {
      email?: string;
      password?: string;
      website?: string;
    };

    // Honeypot bot trap
    if (body.website && body.website.trim().length > 0) {
      return NextResponse.json({ error: "Permintaan ditolak." }, { status: 400 });
    }

    const email = (body.email ?? "").trim().toLowerCase();
    const password = body.password ?? "";
    const ip = getClientIp(req);

    const ipLimit = checkRateLimit(`login:ip:${ip}`, 15, 600);
    if (!ipLimit.allowed) {
      return NextResponse.json(
        {
          error: `Terlalu banyak percobaan masuk. Coba lagi dalam ${ipLimit.retryAfterSeconds} detik.`,
        },
        { status: 429 }
      );
    }

    const emailLimit = checkRateLimit(`login:email:${email}`, 8, 600);
    if (!emailLimit.allowed) {
      return NextResponse.json(
        {
          error: `Akun sementara dibatasi karena terlalu banyak percobaan gagal. Coba lagi dalam ${emailLimit.retryAfterSeconds} detik.`,
        },
        { status: 429 }
      );
    }

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email dan kata sandi wajib diisi." },
        { status: 400 }
      );
    }

    const db = getDb();
    const user = db
      .prepare(
        "SELECT id, name, email, password_hash, role, nim, class_name, class_id, status FROM users WHERE lower(email) = ?"
      )
      .get(email) as
      | {
          id: string;
          name: string;
          email: string;
          password_hash: string;
          role: UserRole;
          nim: string | null;
          class_name: string | null;
          class_id: string | null;
          status: "active" | "pending" | "rejected" | "removed";
        }
      | undefined;

    if (!user || !verifyPassword(password, user.password_hash)) {
      return NextResponse.json(
        { error: "Email atau kata sandi tidak sesuai." },
        { status: 401 }
      );
    }

    if (user.status === "pending") {
      return NextResponse.json(
        {
          error:
            "Akun Anda masih menunggu persetujuan dosen pengampu. Silakan hubungi dosen jika perlu dipercepat.",
        },
        { status: 403 }
      );
    }

    if (user.status !== "active") {
      return NextResponse.json(
        { error: "Akun Anda dinonaktifkan. Hubungi dosen pengampu." },
        { status: 403 }
      );
    }

    resetRateLimit(`login:email:${email}`);

    const { token, expiresAt } = createSession(user.id);
    const res = NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        nim: user.nim,
        className: user.class_name,
        classId: user.class_id,
        status: user.status,
      },
    });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      expires: new Date(expiresAt),
    });
    return res;
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Gagal memproses masuk." }, { status: 500 });
  }
}
