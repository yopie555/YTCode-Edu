import { randomBytes, randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { COURSES } from "@/data/courses";
import {
  canUserManageClass,
  canUserManageStudent,
  serializeAllowedCourseIds,
} from "@/lib/access";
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
      allowedCourses?: string[] | null;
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
    const validCourseIds = new Set(COURSES.map((c) => c.id));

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
        let serializedAllowed: string | null = null;
        if (Array.isArray(body.allowedCourses)) {
          const valid = body.allowedCourses.filter((id) => validCourseIds.has(id));
          if (valid.length === 0) {
            return NextResponse.json(
              { error: "Pilih minimal satu kursus aktif untuk kelas ini." },
              { status: 400 }
            );
          }
          serializedAllowed = serializeAllowedCourseIds(valid);
        }
        db.prepare(
          `INSERT INTO classes (id, name, code, lecturer_id, require_approval, allowed_courses, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?)`
        ).run(
          randomUUID(),
          name,
          code,
          user.id,
          body.requireApproval !== false ? 1 : 0,
          serializedAllowed,
          now
        );

        return NextResponse.json({ ok: true, overview: getLecturerOverviewData(user) });
      }

      case "update_class_courses": {
        const cls = db
          .prepare("SELECT id, lecturer_id FROM classes WHERE id = ?")
          .get(body.classId ?? "") as { id: string; lecturer_id: string | null } | undefined;
        if (!cls) return NextResponse.json({ error: "Kelas tidak ditemukan." }, { status: 404 });
        if (!canUserManageClass(user, cls)) {
          return NextResponse.json(
            { error: "Anda tidak memiliki izin mengelola kelas ini." },
            { status: 403 }
          );
        }
        let serialized: string | null = null;
        if (body.allowedCourses !== null) {
          if (!Array.isArray(body.allowedCourses)) {
            return NextResponse.json(
              { error: "Daftar kursus kelas tidak valid." },
              { status: 400 }
            );
          }
          const valid = body.allowedCourses.filter((id) => validCourseIds.has(id));
          if (valid.length === 0) {
            return NextResponse.json(
              { error: "Pilih minimal satu kursus aktif untuk kelas ini." },
              { status: 400 }
            );
          }
          serialized = serializeAllowedCourseIds(valid);
        }
        db.prepare("UPDATE classes SET allowed_courses = ? WHERE id = ?").run(serialized, cls.id);
        return NextResponse.json({ ok: true, overview: getLecturerOverviewData(user) });
      }

      case "regenerate_class_code": {
        const cls = db
          .prepare("SELECT id, name, lecturer_id FROM classes WHERE id = ?")
          .get(body.classId ?? "") as
          | { id: string; name: string; lecturer_id: string | null }
          | undefined;
        if (!cls) return NextResponse.json({ error: "Kelas tidak ditemukan." }, { status: 404 });
        if (!canUserManageClass(user, cls)) {
          return NextResponse.json(
            { error: "Anda tidak memiliki izin mengelola kelas ini." },
            { status: 403 }
          );
        }
        const newCode = generateClassCode(cls.name);
        db.prepare("UPDATE classes SET code = ? WHERE id = ?").run(newCode, cls.id);
        return NextResponse.json({ ok: true, code: newCode, overview: getLecturerOverviewData(user) });
      }

      case "toggle_class_approval": {
        const cls = db
          .prepare("SELECT id, require_approval, lecturer_id FROM classes WHERE id = ?")
          .get(body.classId ?? "") as
          | { id: string; require_approval: number; lecturer_id: string | null }
          | undefined;
        if (!cls) return NextResponse.json({ error: "Kelas tidak ditemukan." }, { status: 404 });
        if (!canUserManageClass(user, cls)) {
          return NextResponse.json(
            { error: "Anda tidak memiliki izin mengelola kelas ini." },
            { status: 403 }
          );
        }
        db.prepare("UPDATE classes SET require_approval = ? WHERE id = ?").run(
          cls.require_approval ? 0 : 1,
          cls.id
        );
        return NextResponse.json({ ok: true, overview: getLecturerOverviewData(user) });
      }

      case "approve_student": {
        const student = db
          .prepare("SELECT id, class_id FROM users WHERE id = ? AND role = 'student'")
          .get(body.studentId ?? "") as { id: string; class_id: string | null } | undefined;
        if (!student) {
          return NextResponse.json({ error: "Mahasiswa tidak ditemukan." }, { status: 404 });
        }
        if (!canUserManageStudent(user, student.class_id, db)) {
          return NextResponse.json(
            { error: "Anda tidak memiliki izin menyetujui mahasiswa dari kelas lain." },
            { status: 403 }
          );
        }
        db.prepare("UPDATE users SET status = 'active' WHERE id = ? AND role = 'student'").run(
          student.id
        );
        return NextResponse.json({ ok: true, overview: getLecturerOverviewData(user) });
      }

      case "reject_student": {
        const sid = body.studentId ?? "";
        const student = db
          .prepare("SELECT id, class_id FROM users WHERE id = ? AND role = 'student'")
          .get(sid) as { id: string; class_id: string | null } | undefined;
        if (!student) {
          return NextResponse.json({ error: "Mahasiswa tidak ditemukan." }, { status: 404 });
        }
        if (!canUserManageStudent(user, student.class_id, db)) {
          return NextResponse.json(
            { error: "Anda tidak memiliki izin menolak mahasiswa dari kelas lain." },
            { status: 403 }
          );
        }
        db.prepare("UPDATE users SET status = 'rejected' WHERE id = ? AND role = 'student'").run(
          sid
        );
        deleteAllUserSessions(sid);
        return NextResponse.json({ ok: true, overview: getLecturerOverviewData(user) });
      }

      case "remove_student": {
        const sid = body.studentId ?? "";
        const student = db
          .prepare("SELECT id, class_id FROM users WHERE id = ? AND role = 'student'")
          .get(sid) as { id: string; class_id: string | null } | undefined;
        if (!student) {
          return NextResponse.json({ error: "Mahasiswa tidak ditemukan." }, { status: 404 });
        }
        if (!canUserManageStudent(user, student.class_id, db)) {
          return NextResponse.json(
            { error: "Anda tidak memiliki izin mengeluarkan mahasiswa dari kelas lain." },
            { status: 403 }
          );
        }
        db.prepare("UPDATE users SET status = 'removed' WHERE id = ? AND role = 'student'").run(
          sid
        );
        deleteAllUserSessions(sid);
        return NextResponse.json({ ok: true, overview: getLecturerOverviewData(user) });
      }

      case "generate_reset_link": {
        const student = db
          .prepare("SELECT id, name, email, class_id FROM users WHERE id = ? AND role = 'student'")
          .get(body.studentId ?? "") as
          | { id: string; name: string; email: string; class_id: string | null }
          | undefined;
        if (!student) {
          return NextResponse.json({ error: "Mahasiswa tidak ditemukan." }, { status: 404 });
        }
        if (!canUserManageStudent(user, student.class_id, db)) {
          return NextResponse.json(
            { error: "Anda tidak memiliki izin mereset sandi mahasiswa dari kelas lain." },
            { status: 403 }
          );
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
        const cls = db
          .prepare("SELECT id, lecturer_id FROM classes WHERE id = ?")
          .get(body.classId) as { id: string; lecturer_id: string | null } | undefined;
        if (!cls) return NextResponse.json({ error: "Kelas tidak ditemukan." }, { status: 404 });
        if (!canUserManageClass(user, cls)) {
          return NextResponse.json(
            { error: "Anda tidak memiliki izin mengatur tenggat kelas ini." },
            { status: 403 }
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
        return NextResponse.json({ ok: true, overview: getLecturerOverviewData(user) });
      }

      case "delete_deadline": {
        const dl = db
          .prepare(
            `SELECT d.id, c.lecturer_id
             FROM course_deadlines d
             JOIN classes c ON c.id = d.class_id
             WHERE d.id = ?`
          )
          .get(body.deadlineId ?? "") as { id: string; lecturer_id: string | null } | undefined;
        if (!dl) return NextResponse.json({ error: "Tenggat tidak ditemukan." }, { status: 404 });
        if (!canUserManageClass(user, dl)) {
          return NextResponse.json(
            { error: "Anda tidak memiliki izin menghapus tenggat kelas ini." },
            { status: 403 }
          );
        }
        db.prepare("DELETE FROM course_deadlines WHERE id = ?").run(dl.id);
        return NextResponse.json({ ok: true, overview: getLecturerOverviewData(user) });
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
        if (body.classId) {
          const cls = db
            .prepare("SELECT id, lecturer_id FROM classes WHERE id = ?")
            .get(body.classId) as { id: string; lecturer_id: string | null } | undefined;
          if (!cls) return NextResponse.json({ error: "Kelas tidak ditemukan." }, { status: 404 });
          if (!canUserManageClass(user, cls)) {
            return NextResponse.json(
              { error: "Anda tidak memiliki izin mengirim pengumuman ke kelas ini." },
              { status: 403 }
            );
          }
        }
        db.prepare(
          `INSERT INTO announcements (id, class_id, title, body, author_id, created_at)
           VALUES (?, ?, ?, ?, ?, ?)`
        ).run(randomUUID(), body.classId || null, title, content, user.id, now);
        return NextResponse.json({ ok: true, overview: getLecturerOverviewData(user) });
      }

      case "delete_announcement": {
        const ann = db
          .prepare(
            `SELECT a.id, a.author_id, a.class_id, c.lecturer_id
             FROM announcements a
             LEFT JOIN classes c ON c.id = a.class_id
             WHERE a.id = ?`
          )
          .get(body.announcementId ?? "") as
          | {
              id: string;
              author_id: string;
              class_id: string | null;
              lecturer_id: string | null;
            }
          | undefined;
        if (!ann) {
          return NextResponse.json({ error: "Pengumuman tidak ditemukan." }, { status: 404 });
        }
        const canDelete =
          user.role === "superadmin" ||
          ann.author_id === user.id ||
          (ann.class_id !== null && canUserManageClass(user, { lecturer_id: ann.lecturer_id }));
        if (!canDelete) {
          return NextResponse.json(
            { error: "Anda tidak memiliki izin menghapus pengumuman ini." },
            { status: 403 }
          );
        }
        db.prepare("DELETE FROM announcements WHERE id = ?").run(ann.id);
        return NextResponse.json({ ok: true, overview: getLecturerOverviewData(user) });
      }

      case "send_feedback": {
        const comment = (body.comment ?? "").trim();
        if (!body.studentId || !body.courseId || !comment) {
          return NextResponse.json(
            { error: "Mahasiswa, kursus, dan komentar wajib diisi." },
            { status: 400 }
          );
        }
        const student = db
          .prepare("SELECT id, class_id FROM users WHERE id = ? AND role = 'student'")
          .get(body.studentId) as { id: string; class_id: string | null } | undefined;
        if (!student) {
          return NextResponse.json({ error: "Mahasiswa tidak ditemukan." }, { status: 404 });
        }
        if (!canUserManageStudent(user, student.class_id, db)) {
          return NextResponse.json(
            { error: "Anda tidak memiliki izin memberi umpan balik ke mahasiswa kelas lain." },
            { status: 403 }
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
