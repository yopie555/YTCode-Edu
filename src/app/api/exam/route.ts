import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getCourseById } from "@/data/courses";
import { canUserAccessCourse } from "@/lib/access";
import { getCurrentUser } from "@/lib/auth";
import {
  EXAM_DURATION_MINUTES,
  EXAM_MAX_ATTEMPTS,
  EXAM_PASS_PERCENT,
  isExamUnlocked,
} from "@/lib/course-utils";
import { getDb } from "@/lib/db";
import { getStudentProgressData } from "@/lib/progress";
import { ensureSeeded } from "@/lib/seed";
import type { CourseDefinition } from "@/types/course";

export const runtime = "nodejs";

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildSanitizedQuestions(
  course: CourseDefinition,
  questionIds: string[],
  optionOrders: Record<string, number[]>
) {
  const byId = new Map(course.examQuestions.map((q) => [q.id, q]));
  return questionIds
    .map((qid) => {
      const q = byId.get(qid);
      if (!q) return null;
      const order = optionOrders[qid] ?? [0, 1, 2, 3];
      return {
        id: q.id,
        question: q.question,
        options: order.map((origIdx) => q.options[origIdx]),
      };
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));
}

export async function GET(req: Request) {
  ensureSeeded();
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const courseId = new URL(req.url).searchParams.get("courseId") ?? "";
  const course = getCourseById(courseId);
  if (!course) {
    return NextResponse.json({ error: "Kursus tidak ditemukan." }, { status: 404 });
  }
  if (!canUserAccessCourse(user, courseId)) {
    return NextResponse.json(
      { error: "Akses ditolak: kursus ini tidak termasuk dalam daftar kursus aktif kelas Anda." },
      { status: 403 }
    );
  }

  const db = getDb();
  const doneRows = db
    .prepare(
      "SELECT step_id FROM step_progress WHERE user_id = ? AND course_id = ? AND status = 'done'"
    )
    .all(user.id, courseId) as Array<{ step_id: string }>;
  const doneSet = new Set(doneRows.map((r) => r.step_id));
  const unlocked =
    user.role === "lecturer" ||
    user.role === "superadmin" ||
    isExamUnlocked(course, doneSet);

  const attempts = db
    .prepare(
      `SELECT id, question_ids, option_orders, answers, score, total_questions, passed, started_at, expires_at, submitted_at
       FROM exam_attempts
       WHERE user_id = ? AND course_id = ?
       ORDER BY started_at DESC`
    )
    .all(user.id, courseId) as Array<{
    id: string;
    question_ids: string;
    option_orders: string;
    answers: string | null;
    score: number | null;
    total_questions: number;
    passed: number;
    started_at: string;
    expires_at: string;
    submitted_at: string | null;
  }>;

  const active = attempts.find(
    (a) => !a.submitted_at && new Date(a.expires_at).getTime() > Date.now()
  );

  const submitted = attempts.filter((a) => a.submitted_at !== null);
  const bestScore = submitted.reduce((max, a) => Math.max(max, a.score ?? 0), 0);
  const hasPassed = submitted.some((a) => a.passed === 1);

  return NextResponse.json({
    unlocked,
    maxAttempts: EXAM_MAX_ATTEMPTS,
    attemptsUsed: attempts.length,
    passPercent: EXAM_PASS_PERCENT,
    durationMinutes: EXAM_DURATION_MINUTES,
    totalQuestions: course.examQuestions.length,
    bestScore,
    passed: hasPassed,
    history: submitted.map((a) => ({
      id: a.id,
      score: a.score ?? 0,
      passed: a.passed === 1,
      startedAt: a.started_at,
      submittedAt: a.submitted_at,
    })),
    activeAttempt: active
      ? {
          id: active.id,
          expiresAt: active.expires_at,
          questions: buildSanitizedQuestions(
            course,
            JSON.parse(active.question_ids) as string[],
            JSON.parse(active.option_orders) as Record<string, number[]>
          ),
        }
      : null,
  });
}

export async function POST(req: Request) {
  ensureSeeded();
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (user.role !== "student") {
    return NextResponse.json(
      { error: "Dosen hanya dalam mode pratinjau dan tidak dapat mengikuti ujian." },
      { status: 403 }
    );
  }

  try {
    const body = (await req.json()) as {
      action?: "start" | "submit";
      courseId?: string;
      attemptId?: string;
      answers?: Record<string, number>;
    };

    const courseId = body.courseId ?? "";
    const course = getCourseById(courseId);
    if (!course) {
      return NextResponse.json({ error: "Kursus tidak ditemukan." }, { status: 404 });
    }
    if (!canUserAccessCourse(user, courseId)) {
      return NextResponse.json(
        { error: "Akses ditolak: kursus ini tidak termasuk dalam daftar kursus aktif kelas Anda." },
        { status: 403 }
      );
    }

    const db = getDb();

    if (body.action === "start") {
      const doneRows = db
        .prepare(
          "SELECT step_id FROM step_progress WHERE user_id = ? AND course_id = ? AND status = 'done'"
        )
        .all(user.id, courseId) as Array<{ step_id: string }>;
      const doneSet = new Set(doneRows.map((r) => r.step_id));

      if (!isExamUnlocked(course, doneSet)) {
        return NextResponse.json(
          { error: "Selesaikan seluruh pelajaran dan latihan kursus sebelum memulai ujian akhir." },
          { status: 403 }
        );
      }

      const existing = db
        .prepare("SELECT id, submitted_at, expires_at FROM exam_attempts WHERE user_id = ? AND course_id = ?")
        .all(user.id, courseId) as Array<{
        id: string;
        submitted_at: string | null;
        expires_at: string;
      }>;

      const active = existing.find(
        (a) => !a.submitted_at && new Date(a.expires_at).getTime() > Date.now()
      );
      if (active) {
        return NextResponse.json({ error: "Masih ada sesi ujian yang aktif." }, { status: 409 });
      }

      if (existing.length >= EXAM_MAX_ATTEMPTS) {
        return NextResponse.json(
          { error: `Batas maksimal ${EXAM_MAX_ATTEMPTS} kali percobaan ujian telah tercapai.` },
          { status: 403 }
        );
      }

      const shuffledQuestions = shuffleArray(course.examQuestions);
      const questionIds = shuffledQuestions.map((q) => q.id);
      const optionOrders: Record<string, number[]> = {};
      for (const q of shuffledQuestions) {
        optionOrders[q.id] = shuffleArray([0, 1, 2, 3]);
      }

      const id = randomUUID();
      const now = new Date();
      const expiresAt = new Date(
        now.getTime() + EXAM_DURATION_MINUTES * 60 * 1000
      ).toISOString();

      db.prepare(
        `INSERT INTO exam_attempts
          (id, user_id, course_id, question_ids, option_orders, answers, score, total_questions, passed, started_at, expires_at, submitted_at)
         VALUES (?, ?, ?, ?, ?, NULL, NULL, ?, 0, ?, ?, NULL)`
      ).run(
        id,
        user.id,
        courseId,
        JSON.stringify(questionIds),
        JSON.stringify(optionOrders),
        questionIds.length,
        now.toISOString(),
        expiresAt
      );

      return NextResponse.json({
        attempt: {
          id,
          expiresAt,
          questions: buildSanitizedQuestions(course, questionIds, optionOrders),
        },
      });
    }

    if (body.action === "submit") {
      const attemptId = body.attemptId ?? "";
      const attempt = db
        .prepare(
          `SELECT id, user_id, course_id, question_ids, option_orders, total_questions, expires_at, submitted_at
           FROM exam_attempts WHERE id = ? AND user_id = ?`
        )
        .get(attemptId, user.id) as
        | {
            id: string;
            user_id: string;
            course_id: string;
            question_ids: string;
            option_orders: string;
            total_questions: number;
            expires_at: string;
            submitted_at: string | null;
          }
        | undefined;

      if (!attempt) {
        return NextResponse.json({ error: "Sesi ujian tidak ditemukan." }, { status: 404 });
      }
      if (attempt.submitted_at) {
        return NextResponse.json({ error: "Ujian ini sudah dikumpulkan." }, { status: 400 });
      }

      const questionIds = JSON.parse(attempt.question_ids) as string[];
      const optionOrders = JSON.parse(attempt.option_orders) as Record<string, number[]>;
      const answers = body.answers ?? {};
      const byId = new Map(course.examQuestions.map((q) => [q.id, q]));

      let correctCount = 0;
      const review = questionIds.map((qid) => {
        const q = byId.get(qid)!;
        const order = optionOrders[qid] ?? [0, 1, 2, 3];
        const pickedShuffledIdx = answers[qid];
        const pickedOriginalIdx =
          typeof pickedShuffledIdx === "number" && order[pickedShuffledIdx] !== undefined
            ? order[pickedShuffledIdx]
            : null;
        const isCorrect = pickedOriginalIdx === q.correctIndex;
        if (isCorrect) correctCount += 1;

        return {
          id: q.id,
          question: q.question,
          isCorrect,
          yourAnswerText:
            pickedOriginalIdx !== null ? q.options[pickedOriginalIdx] : "(Tidak dijawab)",
          correctAnswerText: q.options[q.correctIndex],
          explanation: q.explanation,
        };
      });

      const score = questionIds.length
        ? Math.round((correctCount / questionIds.length) * 100)
        : 0;
      const passed = score >= EXAM_PASS_PERCENT ? 1 : 0;
      const submittedAt = new Date().toISOString();

      db.prepare(
        `UPDATE exam_attempts
         SET answers = ?, score = ?, passed = ?, submitted_at = ?
         WHERE id = ?`
      ).run(JSON.stringify(answers), score, passed, submittedAt, attempt.id);

      return NextResponse.json({
        score,
        correctCount,
        totalQuestions: questionIds.length,
        passed: passed === 1,
        review,
        progress: getStudentProgressData(user.id),
      });
    }

    return NextResponse.json({ error: "Aksi ujian tidak valid." }, { status: 400 });
  } catch (err) {
    console.error("Exam API error:", err);
    return NextResponse.json({ error: "Gagal memproses ujian." }, { status: 500 });
  }
}
