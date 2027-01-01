import { NextResponse } from "next/server";
import { canUserAccessCourse } from "@/lib/access";
import { getCurrentUser } from "@/lib/auth";
import {
  ANSWER_UNLOCK_MIN_ATTEMPTS,
  getStepXp,
  isLessonUnlocked,
} from "@/lib/course-utils";
import { getDb } from "@/lib/db";
import { findStepInCourse, getStudentProgressData } from "@/lib/progress";
import { ensureSeeded } from "@/lib/seed";

export const runtime = "nodejs";

export async function GET() {
  ensureSeeded();
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json(getStudentProgressData(user.id));
}

export async function POST(req: Request) {
  ensureSeeded();
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (user.role !== "student") {
    return NextResponse.json(
      { error: "Mode pratinjau dosen tidak mencatat progres." },
      { status: 403 }
    );
  }

  try {
    const body = (await req.json()) as {
      action?: "complete" | "skip" | "draft" | "telemetry";
      courseId?: string;
      stepId?: string;
      code?: string;
      pasteBlockedDelta?: number;
      suspiciousBurstsDelta?: number;
      viewedAnswer?: boolean;
      hintUsed?: boolean;
      incrementAttempt?: boolean;
    };

    const courseId = body.courseId ?? "";
    const stepId = body.stepId ?? "";
    const found = findStepInCourse(courseId, stepId);
    if (!found) {
      return NextResponse.json(
        { error: "Kursus atau langkah tidak ditemukan." },
        { status: 404 }
      );
    }
    if (!canUserAccessCourse(user, courseId)) {
      return NextResponse.json(
        { error: "Akses ditolak: kursus ini tidak termasuk dalam daftar kursus aktif kelas Anda." },
        { status: 403 }
      );
    }

    const db = getDb();
    const now = new Date().toISOString();

    if (body.action === "draft") {
      const code = typeof body.code === "string" ? body.code : "";
      db.prepare(
        `INSERT INTO step_drafts (user_id, course_id, step_id, code, updated_at)
         VALUES (?, ?, ?, ?, ?)
         ON CONFLICT(user_id, course_id, step_id) DO UPDATE SET
           code = excluded.code,
           updated_at = excluded.updated_at`
      ).run(user.id, courseId, stepId, code, now);
      return NextResponse.json({ ok: true });
    }

    // Check sequential lesson lock for mutations on step_progress
    const doneRows = db
      .prepare(
        "SELECT step_id FROM step_progress WHERE user_id = ? AND course_id = ? AND status = 'done'"
      )
      .all(user.id, courseId) as Array<{ step_id: string }>;
    const doneSet = new Set(doneRows.map((r) => r.step_id));
    const lessonIdx = found.course.lessons.findIndex((l) => l.id === found.lesson.id);

    if (!isLessonUnlocked(found.course, lessonIdx, doneSet)) {
      return NextResponse.json(
        { error: "Pelajaran ini masih terkunci. Selesaikan pelajaran sebelumnya terlebih dahulu." },
        { status: 403 }
      );
    }

    const existing = db
      .prepare(
        "SELECT status, attempts, viewed_answer, hint_used FROM step_progress WHERE user_id = ? AND course_id = ? AND step_id = ?"
      )
      .get(user.id, courseId, stepId) as
      | { status: string; attempts: number; viewed_answer: number; hint_used: number }
      | undefined;

    if (body.action === "complete") {
      if (
        (found.course.language === "javascript" ||
          found.course.language === "python" ||
          found.course.language === "sql" ||
          found.course.language === "java") &&
        found.step.jenis === "latihan"
      ) {
        return NextResponse.json(
          { error: "Latihan pemrograman dinilai otomatis di server melalui compiler Piston." },
          { status: 403 }
        );
      }
      const usedAnswer = Boolean(body.viewedAnswer || existing?.viewed_answer);
      const xp = getStepXp(found.step, usedAnswer);
      const maxStepXp = getStepXp(found.step, false);
      const code = typeof body.code === "string" ? body.code : null;
      const pasteDelta = Math.max(0, Math.min(50, Number(body.pasteBlockedDelta ?? 0)));
      const burstDelta = Math.max(0, Math.min(50, Number(body.suspiciousBurstsDelta ?? 0)));
      const viewedAnswerInt = usedAnswer ? 1 : 0;
      const hintInt = body.hintUsed ? 1 : 0;

      db.prepare(
        `INSERT INTO step_progress
          (user_id, course_id, step_id, status, xp_earned, last_code, attempts, paste_blocked_count, viewed_answer, hint_used, suspicious_bursts, updated_at)
         VALUES (?, ?, ?, 'done', ?, ?, 1, ?, ?, ?, ?, ?)
         ON CONFLICT(user_id, course_id, step_id) DO UPDATE SET
           status = 'done',
           xp_earned = CASE
             WHEN step_progress.status = 'done' THEN MIN(step_progress.xp_earned, ?)
             ELSE excluded.xp_earned
           END,
           last_code = COALESCE(excluded.last_code, step_progress.last_code),
           attempts = step_progress.attempts + 1,
           paste_blocked_count = step_progress.paste_blocked_count + excluded.paste_blocked_count,
           viewed_answer = MAX(step_progress.viewed_answer, excluded.viewed_answer),
           hint_used = MAX(step_progress.hint_used, excluded.hint_used),
           suspicious_bursts = step_progress.suspicious_bursts + excluded.suspicious_bursts,
           updated_at = excluded.updated_at`
      ).run(
        user.id,
        courseId,
        stepId,
        xp,
        code,
        pasteDelta,
        viewedAnswerInt,
        hintInt,
        burstDelta,
        now,
        maxStepXp
      );

      return NextResponse.json({
        ok: true,
        xpAwarded: xp,
        progress: getStudentProgressData(user.id),
      });
    }

    if (body.action === "skip") {
      if (!existing) {
        db.prepare(
          `INSERT INTO step_progress
            (user_id, course_id, step_id, status, xp_earned, last_code, attempts, paste_blocked_count, viewed_answer, hint_used, suspicious_bursts, updated_at)
           VALUES (?, ?, ?, 'skipped', 0, NULL, 0, 0, 0, 0, 0, ?)`
        ).run(user.id, courseId, stepId, now);
      } else if (existing.status === "in_progress") {
        db.prepare(
          `UPDATE step_progress SET status = 'skipped', updated_at = ?
           WHERE user_id = ? AND course_id = ? AND step_id = ?`
        ).run(now, user.id, courseId, stepId);
      }

      return NextResponse.json({ ok: true, progress: getStudentProgressData(user.id) });
    }

    if (body.action === "telemetry") {
      const pasteDelta = Math.max(0, Math.min(20, Number(body.pasteBlockedDelta ?? 0)));
      const burstDelta = Math.max(0, Math.min(20, Number(body.suspiciousBurstsDelta ?? 0)));
      const attemptDelta = body.incrementAttempt ? 1 : 0;
      const hintInt = body.hintUsed ? 1 : 0;

      // Enforce gated "Lihat Jawaban": only allow setting viewed_answer if attempts >= ANSWER_UNLOCK_MIN_ATTEMPTS
      let viewedAnswerInt = 0;
      if (body.viewedAnswer) {
        const currentAttempts = existing?.attempts ?? 0;
        if (currentAttempts < ANSWER_UNLOCK_MIN_ATTEMPTS && existing?.status !== "done") {
          return NextResponse.json(
            {
              error: `Lihat Jawaban terbuka setelah minimal ${ANSWER_UNLOCK_MIN_ATTEMPTS} kali percobaan gagal.`,
            },
            { status: 403 }
          );
        }
        viewedAnswerInt = 1;
      }

      if (existing) {
        db.prepare(
          `UPDATE step_progress
           SET attempts = attempts + ?,
               paste_blocked_count = paste_blocked_count + ?,
               suspicious_bursts = suspicious_bursts + ?,
               viewed_answer = MAX(viewed_answer, ?),
               hint_used = MAX(hint_used, ?),
               updated_at = ?
           WHERE user_id = ? AND course_id = ? AND step_id = ?`
        ).run(
          attemptDelta,
          pasteDelta,
          burstDelta,
          viewedAnswerInt,
          hintInt,
          now,
          user.id,
          courseId,
          stepId
        );
      } else {
        db.prepare(
          `INSERT INTO step_progress
            (user_id, course_id, step_id, status, xp_earned, last_code, attempts, paste_blocked_count, viewed_answer, hint_used, suspicious_bursts, updated_at)
           VALUES (?, ?, ?, 'in_progress', 0, NULL, ?, ?, ?, ?, ?, ?)`
        ).run(
          user.id,
          courseId,
          stepId,
          attemptDelta,
          pasteDelta,
          viewedAnswerInt,
          hintInt,
          burstDelta,
          now
        );
      }
      return NextResponse.json({
        ok: true,
        attempts: (existing?.attempts ?? 0) + attemptDelta,
      });
    }

    return NextResponse.json({ error: "Aksi tidak dikenali." }, { status: 400 });
  } catch (err) {
    console.error("Progress POST error:", err);
    return NextResponse.json({ error: "Gagal menyimpan progres." }, { status: 500 });
  }
}
