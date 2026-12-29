import { randomBytes, randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { createPasswordResetToken, deleteAllUserSessions, getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getLecturerOverviewData } from "@/lib/progress";
import { ensureSeeded } from "@/lib/seed";

export const runtime = "nodejs";

function generateClassCode(name: string): string {
  const prefix = name
    .replace(/[^A-Za-z0-9]/g, "")
    .toUpperCase()
    .slice(0, 6) || "KLS";
  const suffix = randomBytes(2).toString("hex").toUpperCase();
  return `${prefix}-${suffix}`;
}

export async function POST(req: Request) {
  ensureSeeded();
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (user.role !== "lecturer" && user.role !== "superadmin") {
    return NextResponse.json({ error: "Akses khusus dosen." }, { status: 403 });
  }

  try {
    const body = (await req.json()) as {
      action?: string;
      name?: string;
      code?: string;
      requireApproval?: boolean;
      classId?: string | null;
      studentId?: string;
      courseId?: string;
      stepId?: string | null;
      dueAt?: string;
      note?: string;
      deadlineId?: string;
      title?: string;
      body?: string;
      announcementId?: string;
      comment?: string;
    };

    const db = getDb();
    const now = new Date().toISOString();

    switch (body.action) {
      case "create_class": {
        const name = (body.name ?? "").trim().toUpperCase();
        if (!name) {
          return NextResponse.json({ error: "Nama kelas wajib diisi." }, { status: 400 });
        }
        const code = (body.code ?? "").trim().toUpperCase() || generateClassCode(name);
        const dup = db.prepare("SELECT id FROM classes WHERE upper(code) = ?").get(code);
        if (dup) {
          return NextResponse.json({ error: "Kode kelas sudah digunakan." }, { status: 409 });
        }
        db.prepare(
          `INSERT INTO classes (id, name, code, lecturer_id, require_approval, created_at)
           VALUES (?, ?, ?, ?, ?, ?)`
        ).run(randomUUID(), name, code, user.id, body.requireApproval !== false ? 1 : 0, now);

        return NextResponse.json({ ok: true, overview: getLecturerOverviewData() });
      }

      case "regenerate_class_code": {
        const cls = db
          .prepare("SELECT id, name FROM classes WHERE id = ?")
          .get(body.classId ?? "") as { id: string; name: string } | undefined;
        if (!cls) return NextResponse.json({ error: "Kelas tidak ditemukan." }, { status: 404 });
        const newCode = generateClassCode(cls.name);
        db.prepare("UPDATE classes SET code = ? WHERE id = ?").run(newCode, cls.id);
        return NextResponse.json({ ok: true, code: newCode, overview: getLecturerOverviewData() });
      }

      case "toggle_class_approval": {
        const cls = db
          .prepare("SELECT id, require_approval FROM classes WHERE id = ?")
          .get(body.classId ?? "") as { id: string; require_approval: number } | undefined;
        if (!cls) return NextResponse.json({ error: "Kelas tidak ditemukan." }, { status: 404 });
        db.prepare("UPDATE classes SET require_approval = ? WHERE id = ?").run(
          cls.require_approval ? 0 : 1,
          cls.id
        );
        return NextResponse.json({ ok: true, overview: getLecturerOverviewData() });
      }

      case "approve_student": {
        db.prepare("UPDATE users SET status = 'active' WHERE id = ? AND role = 'student'").run(
          body.studentId ?? ""
        );
        return NextResponse.json({ ok: true, overview: getLecturerOverviewData() });
      }

      case "reject_student": {
        const sid = body.studentId ?? "";
        db.prepare("UPDATE users SET status = 'rejected' WHERE id = ? AND role = 'student'").run(
          sid
        );
        deleteAllUserSessions(sid);
        return NextResponse.json({ ok: true, overview: getLecturerOverviewData() });
      }

      case "remove_student": {
        const sid = body.studentId ?? "";
        db.prepare("UPDATE users SET status = 'removed' WHERE id = ? AND role = 'student'").run(
          sid
        );
        deleteAllUserSessions(sid);
        return NextResponse.json({ ok: true, overview: getLecturerOverviewData() });
      }

      case "generate_reset_link": {
        const student = db
          .prepare("SELECT id, name, email FROM users WHERE id = ? AND role = 'student'")
          .get(body.studentId ?? "") as { id: string; name: string; email: string } | undefined;
        if (!student) {
          return NextResponse.json({ error: "Mahasiswa tidak ditemukan." }, { status: 404 });
        }
        const { rawToken, expiresAt } = createPasswordResetToken(student.id);
        const origin = new URL(req.url).origin;
        return NextResponse.json({
          ok: true,
          resetUrl: `${origin}/reset-password?token=${rawToken}`,
          expiresAt,
          studentName: student.name,
        });
      }

      case "set_deadline": {
        if (!body.classId || !body.courseId || !body.dueAt) {
          return NextResponse.json(
            { error: "Kelas, kursus, dan tanggal tenggat wajib diisi." },
            { status: 400 }
          );
        }
        db.prepare(
          `INSERT INTO course_deadlines (id, class_id, course_id, due_at, note, created_by, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT(class_id, course_id) DO UPDATE SET
             due_at = excluded.due_at,
             note = excluded.note,
             updated_at = excluded.updated_at`
        ).run(
          randomUUID(),
          body.classId,
          body.courseId,
          body.dueAt,
          (body.note ?? "").trim() || null,
          user.id,
          now
        );
        return NextResponse.json({ ok: true, overview: getLecturerOverviewData() });
      }

      case "delete_deadline": {
        db.prepare("DELETE FROM course_deadlines WHERE id = ?").run(body.deadlineId ?? "");
        return NextResponse.json({ ok: true, overview: getLecturerOverviewData() });
      }

      case "post_announcement": {
        const title = (body.title ?? "").trim();
        const content = (body.body ?? "").trim();
        if (!title || !content) {
          return NextResponse.json(
            { error: "Judul dan isi pengumuman wajib diisi." },
            { status: 400 }
          );
        }
        db.prepare(
          `INSERT INTO announcements (id, class_id, title, body, author_id, created_at)
           VALUES (?, ?, ?, ?, ?, ?)`
        ).run(randomUUID(), body.classId || null, title, content, user.id, now);
        return NextResponse.json({ ok: true, overview: getLecturerOverviewData() });
      }

      case "delete_announcement": {
        db.prepare("DELETE FROM announcements WHERE id = ?").run(body.announcementId ?? "");
        return NextResponse.json({ ok: true, overview: getLecturerOverviewData() });
      }

      case "send_feedback": {
        const comment = (body.comment ?? "").trim();
        if (!body.studentId || !body.courseId || !comment) {
          return NextResponse.json(
            { error: "Mahasiswa, kursus, dan komentar wajib diisi." },
            { status: 400 }
          );
        }
        db.prepare(
          `INSERT INTO student_feedback (id, student_id, lecturer_id, course_id, step_id, comment, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?)`
        ).run(
          randomUUID(),
          body.studentId,
          user.id,
          body.courseId,
          body.stepId || null,
          comment,
          now
        );
        return NextResponse.json({ ok: true });
      }

      default:
        return NextResponse.json({ error: "Aksi tidak dikenali." }, { status: 400 });
    }
  } catch (err) {
    console.error("Lecturer manage error:", err);
    return NextResponse.json({ error: "Gagal memproses aksi dosen." }, { status: 500 });
  }
}
