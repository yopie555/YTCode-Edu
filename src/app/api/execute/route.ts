import { NextResponse } from "next/server";
import { canUserAccessCourse } from "@/lib/access";
import { getCurrentUser } from "@/lib/auth";
import { getStepXp, isLessonUnlocked } from "@/lib/course-utils";
import { getDb } from "@/lib/db";
import {
  ensureJavaRuntime,
  ensureJsRuntime,
  ensurePythonRuntime,
  ensureSqliteRuntime,
  executeOnPiston,
} from "@/lib/piston";
import { findStepInCourse, getStudentProgressData } from "@/lib/progress";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  evaluateCodeExercise,
  evaluateSqlExercise,
  formatSqlResultTable,
  parseSqliteJsonArrays,
  wrapJavaForPiston,
  type ConsoleEntry,
} from "@/lib/runners";
import { ensureSeeded } from "@/lib/seed";

export const runtime = "nodejs";

export async function POST(req: Request) {
  ensureSeeded();
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const limit = checkRateLimit(`piston-exec:${user.id}`, 30, 60);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: `Terlalu banyak eksekusi kode berturut-turut. Tunggu ${limit.retryAfterSeconds} detik.`,
      },
      { status: 429 }
    );
  }

  try {
    const body = (await req.json()) as {
      courseId?: string;
      stepId?: string;
      code?: string;
      check?: boolean;
    };

    const courseId = body.courseId ?? "";
    const stepId = body.stepId ?? "";
    const code = typeof body.code === "string" ? body.code : "";
    const shouldCheck = Boolean(body.check);

    if (code.length > 50000) {
      return NextResponse.json({ error: "Ukuran kode melebihi batas 50 KB." }, { status: 400 });
    }

    const found = findStepInCourse(courseId, stepId);
    if (!found) {
      return NextResponse.json({ error: "Kursus atau langkah tidak ditemukan." }, { status: 404 });
    }
    if (!canUserAccessCourse(user, courseId)) {
      return NextResponse.json(
        { error: "Akses ditolak: kursus ini tidak termasuk dalam daftar kursus aktif kelas Anda." },
        { status: 403 }
      );
    }

    if (
      found.course.language !== "javascript" &&
      found.course.language !== "python" &&
      found.course.language !== "sql" &&
      found.course.language !== "java"
    ) {
      return NextResponse.json(
        { error: "Endpoint Piston saat ini hanya untuk kursus berbasis runtime server." },
        { status: 400 }
      );
    }

    const db = getDb();
    const lessonIdx = found.course.lessons.findIndex((l) => l.id === found.lesson.id);

    if (user.role === "student") {
      const doneRows = db
        .prepare(
          "SELECT step_id FROM step_progress WHERE user_id = ? AND course_id = ? AND status = 'done'"
        )
        .all(user.id, courseId) as Array<{ step_id: string }>;
      const doneSet = new Set(doneRows.map((r) => r.step_id));
      if (!isLessonUnlocked(found.course, lessonIdx, doneSet)) {
        return NextResponse.json(
          { error: "Pelajaran ini masih terkunci. Selesaikan pelajaran sebelumnya terlebih dahulu." },
          { status: 403 }
        );
      }
    }

    if (found.course.language === "sql") {
      if (/^\s*\./m.test(code)) {
        return NextResponse.json(
          { error: "Perintah dot-command SQLite (baris diawali titik .) tidak diizinkan." },
          { status: 400 }
        );
      }

      const sqlRuntime = await ensureSqliteRuntime();
      const verifyBlock = shouldCheck && found.step.sqlVerify ? found.step.sqlVerify : "";
      const script = [
        "PRAGMA foreign_keys = ON;",
        found.step.sqlSeed ?? "",
        ".headers on",
        ".mode json",
        code,
        ";",
        "SELECT '__YTCODE_SEP__' AS __ytcode_sep__;",
        verifyBlock,
      ].join("\n");

      const pistonRes = await executeOnPiston({
        language: sqlRuntime.language,
        version: sqlRuntime.version,
        filename: found.step.fileName ?? "query.sql",
        content: script,
        runTimeoutMs: 5000,
      });

      const rawStdout = pistonRes.run.stdout ?? "";
      const rawStderr = (pistonRes.run.stderr ?? "").trim();
      const hasError =
        Boolean(rawStderr) ||
        (pistonRes.run.code !== null && pistonRes.run.code !== 0) ||
        pistonRes.run.signal === "SIGKILL";

      const logs: ConsoleEntry[] = [];
      const sepPattern = /\[\{\s*"__ytcode_sep__"\s*:\s*"__YTCODE_SEP__"\s*\}\]/;
      const sepMatch = rawStdout.match(sepPattern);
      const beforeSep = sepMatch ? rawStdout.slice(0, sepMatch.index) : rawStdout;
      const afterSep =
        sepMatch && sepMatch.index !== undefined
          ? rawStdout.slice(sepMatch.index + sepMatch[0].length)
          : "";

      const studentSets = parseSqliteJsonArrays(beforeSep);
      const verifySets = parseSqliteJsonArrays(afterSep);

      if (studentSets.length > 0) {
        for (const rowSet of studentSets) {
          logs.push({ level: "log", text: formatSqlResultTable(rowSet) });
        }
      } else if (!hasError) {
        logs.push({
          level: "info",
          text: "Kueri berhasil dieksekusi pada sandbox SQLite (dataset direset tiap percobaan).",
        });
      }

      if (verifySets.length > 0) {
        const lastVerify = verifySets[verifySets.length - 1];
        logs.push({
          level: "info",
          text: `Hasil verifikasi database:\n${formatSqlResultTable(lastVerify)}`,
        });
      }

      if (pistonRes.run.signal === "SIGKILL") {
        logs.push({
          level: "warn",
          text: "Eksekusi SQL dihentikan karena melebihi batas waktu (5 detik) atau memori.",
        });
      } else if (rawStderr) {
        logs.push({ level: "error", text: rawStderr });
      }

      const targetRows = found.step.sqlVerify
        ? verifySets[verifySets.length - 1] ?? []
        : studentSets[studentSets.length - 1] ?? [];

      let evaluation = null;
      let updatedProgress = null;

      if (shouldCheck) {
        evaluation = evaluateSqlExercise(found.step, code, targetRows, hasError);

        if (user.role === "student") {
          const now = new Date().toISOString();
          const existing = db
            .prepare(
              "SELECT status, attempts, viewed_answer FROM step_progress WHERE user_id = ? AND course_id = ? AND step_id = ?"
            )
            .get(user.id, courseId, stepId) as
            | { status: string; attempts: number; viewed_answer: number }
            | undefined;

          if (evaluation.passed) {
            const usedAnswer = Boolean(existing?.viewed_answer);
            const xp = getStepXp(found.step, usedAnswer);
            const maxStepXp = getStepXp(found.step, false);
            db.prepare(
              `INSERT INTO step_progress
                (user_id, course_id, step_id, status, xp_earned, last_code, attempts, paste_blocked_count, viewed_answer, hint_used, suspicious_bursts, updated_at)
               VALUES (?, ?, ?, 'done', ?, ?, 1, 0, ?, 0, 0, ?)
               ON CONFLICT(user_id, course_id, step_id) DO UPDATE SET
                 status = 'done',
                 xp_earned = CASE
                   WHEN step_progress.status = 'done' THEN MIN(step_progress.xp_earned, ?)
                   ELSE excluded.xp_earned
                 END,
                 last_code = excluded.last_code,
                 attempts = step_progress.attempts + 1,
                 updated_at = excluded.updated_at`
            ).run(user.id, courseId, stepId, xp, code, usedAnswer ? 1 : 0, now, maxStepXp);
            updatedProgress = getStudentProgressData(user.id);
          } else {
            if (existing) {
              db.prepare(
                `UPDATE step_progress SET attempts = attempts + 1, last_code = ?, updated_at = ?
                 WHERE user_id = ? AND course_id = ? AND step_id = ?`
              ).run(code, now, user.id, courseId, stepId);
            } else {
              db.prepare(
                `INSERT INTO step_progress
                  (user_id, course_id, step_id, status, xp_earned, last_code, attempts, paste_blocked_count, viewed_answer, hint_used, suspicious_bursts, updated_at)
                 VALUES (?, ?, ?, 'in_progress', 0, ?, 1, 0, 0, 0, 0, ?)`
              ).run(user.id, courseId, stepId, code, now);
            }
            updatedProgress = getStudentProgressData(user.id);
          }
        }
      }

      return NextResponse.json({
        engine: "piston",
        runtime: `${sqlRuntime.language} ${sqlRuntime.version}`,
        logs,
        evaluation,
        progress: updatedProgress,
      });
    }

    const runtimeInfo =
      found.course.language === "python"
        ? await ensurePythonRuntime()
        : found.course.language === "java"
        ? await ensureJavaRuntime()
        : await ensureJsRuntime();

    const rawProgram =
      found.course.language === "java" ? wrapJavaForPiston(code) : code;

    const fullCode =
      shouldCheck && found.step.uji
        ? found.course.language === "python"
          ? `${rawProgram}\n\n${found.step.uji}`
          : `${rawProgram}\n;\n${found.step.uji}`
        : rawProgram;

    const defaultFilename =
      found.course.language === "python"
        ? "main.py"
        : found.course.language === "java"
        ? "Main.java"
        : "main.js";

    const pistonRes = await executeOnPiston({
      language: runtimeInfo.language,
      version: runtimeInfo.version,
      filename: found.step.fileName ?? defaultFilename,
      content: fullCode,
      stdin: found.step.stdin,
      extraFiles: found.step.starterFiles,
      runTimeoutMs: 5000,
    });

    const logs: ConsoleEntry[] = [];
    let unitPassed: boolean | null = null;

    const compileStderr = (pistonRes.compile?.stderr ?? pistonRes.compile?.output ?? "").trim();
    const compileFailed = Boolean(
      pistonRes.compile &&
        ((pistonRes.compile.code !== null && pistonRes.compile.code !== 0) ||
          Boolean(compileStderr))
    );

    const rawStdout = pistonRes.run.stdout ?? "";
    const stdoutLines = rawStdout.split(/\r?\n/);
    // Drop single trailing empty line produced by final newline
    if (stdoutLines.length > 0 && stdoutLines[stdoutLines.length - 1] === "") {
      stdoutLines.pop();
    }

    for (const line of stdoutLines) {
      if (line === "__UJI_LULUS__") {
        unitPassed = true;
        continue;
      }
      if (line === "__UJI_GAGAL__") {
        unitPassed = false;
        continue;
      }
      logs.push({ level: "log", text: line });
    }

    const rawStderr = (pistonRes.run.stderr ?? "").trim();
    const hasError =
      compileFailed ||
      Boolean(rawStderr) ||
      (pistonRes.run.code !== null && pistonRes.run.code !== 0) ||
      pistonRes.run.signal === "SIGKILL";

    if (compileFailed) {
      logs.push({
        level: "error",
        text: compileStderr || "Kompilasi gagal — periksa kembali sintaks kodemu.",
      });
    } else if (pistonRes.run.signal === "SIGKILL") {
      logs.push({
        level: "warn",
        text: "Kode dihentikan karena melebihi batas waktu (5 detik) atau memori. Periksa apakah ada perulangan tanpa henti.",
      });
    } else if (rawStderr) {
      logs.push({ level: "error", text: rawStderr });
    }

    let evaluation = null;
    let updatedProgress = null;

    if (shouldCheck) {
      evaluation = evaluateCodeExercise(found.step, code, logs, unitPassed, hasError);

      if (user.role === "student") {
        const now = new Date().toISOString();
        const existing = db
          .prepare(
            "SELECT status, attempts, viewed_answer FROM step_progress WHERE user_id = ? AND course_id = ? AND step_id = ?"
          )
          .get(user.id, courseId, stepId) as
          | { status: string; attempts: number; viewed_answer: number }
          | undefined;

        if (evaluation.passed) {
          const usedAnswer = Boolean(existing?.viewed_answer);
          const xp = getStepXp(found.step, usedAnswer);
          const maxStepXp = getStepXp(found.step, false);
          db.prepare(
            `INSERT INTO step_progress
              (user_id, course_id, step_id, status, xp_earned, last_code, attempts, paste_blocked_count, viewed_answer, hint_used, suspicious_bursts, updated_at)
             VALUES (?, ?, ?, 'done', ?, ?, 1, 0, ?, 0, 0, ?)
             ON CONFLICT(user_id, course_id, step_id) DO UPDATE SET
               status = 'done',
               xp_earned = CASE
                 WHEN step_progress.status = 'done' THEN MIN(step_progress.xp_earned, ?)
                 ELSE excluded.xp_earned
               END,
               last_code = excluded.last_code,
               attempts = step_progress.attempts + 1,
               updated_at = excluded.updated_at`
          ).run(user.id, courseId, stepId, xp, code, usedAnswer ? 1 : 0, now, maxStepXp);
          updatedProgress = getStudentProgressData(user.id);
        } else {
          if (existing) {
            db.prepare(
              `UPDATE step_progress SET attempts = attempts + 1, last_code = ?, updated_at = ?
               WHERE user_id = ? AND course_id = ? AND step_id = ?`
            ).run(code, now, user.id, courseId, stepId);
          } else {
            db.prepare(
              `INSERT INTO step_progress
                (user_id, course_id, step_id, status, xp_earned, last_code, attempts, paste_blocked_count, viewed_answer, hint_used, suspicious_bursts, updated_at)
               VALUES (?, ?, ?, 'in_progress', 0, ?, 1, 0, 0, 0, 0, ?)`
            ).run(user.id, courseId, stepId, code, now);
          }
          updatedProgress = getStudentProgressData(user.id);
        }
      }
    }

    return NextResponse.json({
      engine: "piston",
      runtime: `${runtimeInfo.language} ${runtimeInfo.version}`,
      logs,
      evaluation,
      progress: updatedProgress,
    });
  } catch (err) {
    console.error("Piston execute error:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? `Layanan compiler Piston belum siap: ${err.message}`
            : "Gagal mengeksekusi kode di Piston.",
      },
      { status: 502 }
    );
  }
}
