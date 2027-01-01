import { randomBytes, randomUUID } from "node:crypto";
import { COURSES } from "@/data/courses";
import { flattenCourseSteps } from "./course-utils";
import { getDb } from "./db";
import { hashPassword, verifyPassword } from "./auth";

declare global {
  var __ytcodeSeeded: boolean | undefined;
}

/**
 * Ensures initial lecturer/class records exist and rotates any legacy
 * compromised demo passwords if present in an older volume database.
 */
export function ensureSeeded(): void {
  if (globalThis.__ytcodeSeeded) return;
  const db = getDb();

  // Rotate legacy compromised demo passwords if present in an older volume database
  const lecturerPwdEnv = process.env.ADMIN_INITIAL_PASSWORD;
  const studentPwdEnv = process.env.STUDENT_INITIAL_PASSWORD;
  const superadminPwdEnv = process.env.SUPERADMIN_INITIAL_PASSWORD;
  const superadminEmail = (process.env.SUPERADMIN_EMAIL || "superadmin@ytcode.ac.id")
    .trim()
    .toLowerCase();

  const existingUsers = db
    .prepare("SELECT id, email, role, password_hash, class_name, class_id FROM users")
    .all() as Array<{
    id: string;
    email: string;
    role: "student" | "lecturer" | "superadmin";
    password_hash: string;
    class_name: string | null;
    class_id: string | null;
  }>;

  const now = new Date().toISOString();

  if (existingUsers.length === 0) {
    const lecturerPass = lecturerPwdEnv || randomBytes(12).toString("base64url");
    const studentPass = studentPwdEnv || randomBytes(12).toString("base64url");
    const superadminPass = superadminPwdEnv || randomBytes(12).toString("base64url");

    const insertUser = db.prepare(
      `INSERT INTO users (id, name, email, password_hash, role, nim, class_name, status, class_id, email_verified, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'active', ?, 1, ?)`
    );

    insertUser.run(
      randomUUID(),
      "Superadmin YTCode Edu",
      superadminEmail,
      hashPassword(superadminPass),
      "superadmin",
      null,
      null,
      null,
      now
    );

    const lecturerId = randomUUID();
    insertUser.run(
      lecturerId,
      "Dr. Budi Santoso, M.Kom.",
      process.env.ADMIN_EMAIL || "dosen@ytcode.ac.id",
      hashPassword(lecturerPass),
      "lecturer",
      null,
      null,
      null,
      now
    );

    const classRplId = randomUUID();
    const classTiId = randomUUID();
    const insertClass = db.prepare(
      `INSERT INTO classes (id, name, code, lecturer_id, require_approval, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`
    );
    insertClass.run(classRplId, "RPL-1A", `RPL1A-${randomBytes(3).toString("hex").toUpperCase()}`, lecturerId, 1, now);
    insertClass.run(classTiId, "TI-1B", `TI1B-${randomBytes(3).toString("hex").toUpperCase()}`, lecturerId, 1, now);

    const sariId = randomUUID();
    insertUser.run(
      sariId,
      "Sari Wulandari",
      "sari@student.ac.id",
      hashPassword(studentPass),
      "student",
      "2401001",
      "RPL-1A",
      classRplId,
      now
    );

    const andiId = randomUUID();
    insertUser.run(
      andiId,
      "Andi Pratama",
      "andi@student.ac.id",
      hashPassword(studentPass),
      "student",
      "2401002",
      "RPL-1A",
      classRplId,
      now
    );

    const citraId = randomUUID();
    insertUser.run(
      citraId,
      "Citra Lestari",
      "citra@student.ac.id",
      hashPassword(studentPass),
      "student",
      "2401003",
      "TI-1B",
      classTiId,
      now
    );

    const insertProgress = db.prepare(
      `INSERT INTO step_progress
        (user_id, course_id, step_id, status, xp_earned, last_code, attempts, paste_blocked_count, viewed_answer, hint_used, suspicious_bursts, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, ?)`
    );

    // Sari: HTML Lesson 1-2 + JS Lesson 1
    for (const [stepId, xp] of [
      ["h1", 0],
      ["h2", 0],
      ["h3", 30],
      ["h4", 0],
      ["h5", 30],
      ["h6", 20],
    ] as const) {
      insertProgress.run(sariId, "html-dasar", stepId, "done", xp, null, 1, 0, 0, now);
    }

    for (const [stepId, xp] of [
      ["v1", 0],
      ["v2", 0],
      ["v3", 30],
      ["v4", 0],
      ["v5", 30],
      ["o1", 0],
      ["o2", 30],
    ] as const) {
      insertProgress.run(sariId, "javascript-pemula", stepId, "done", xp, null, 2, 1, 0, now);
    }

    // Andi: HTML completed + CSS Lesson 1-2
    for (const [stepId, xp] of [
      ["h1", 0],
      ["h2", 0],
      ["h3", 30],
      ["h4", 0],
      ["h5", 30],
      ["h6", 20],
      ["h7", 0],
      ["h8", 30],
      ["h9", 0],
      ["h10", 30],
      ["h11", 20],
      ["h12", 20],
    ] as const) {
      insertProgress.run(andiId, "html-dasar", stepId, "done", xp, null, 1, 0, 0, now);
    }
    for (const [stepId, xp] of [
      ["c1", 0],
      ["c2", 30],
      ["c3", 0],
      ["c4", 30],
    ] as const) {
      insertProgress.run(andiId, "css-dasar", stepId, "done", xp, null, 2, 0, 0, now);
    }

    // Citra: just started JS
    insertProgress.run(citraId, "javascript-pemula", "v1", "done", 0, null, 1, 0, 0, now);
    insertProgress.run(citraId, "javascript-pemula", "v2", "done", 0, null, 1, 0, 0, now);
    insertProgress.run(citraId, "javascript-pemula", "v3", "skipped", 0, null, 1, 3, 1, now);

    // Seed sample announcement
    db.prepare(
      `INSERT INTO announcements (id, class_id, title, body, author_id, created_at)
       VALUES (?, NULL, ?, ?, ?, ?)`
    ).run(
      randomUUID(),
      "Selamat Datang di Praktikum Pemrograman Fundamental",
      "Kerjakan materi secara berurutan mulai dari HTML5 Semantik, CSS3 Layout, lalu JavaScript. Ketik semua kode secara manual tanpa menyalin dari luar.",
      lecturerId,
      now
    );
  } else {
    // Rotate legacy compromised passwords ('dosen123' / 'mahasiswa123') if still present on volume
    const updatePwd = db.prepare("UPDATE users SET password_hash = ? WHERE id = ?");
    for (const u of existingUsers) {
      if (u.role === "lecturer" && verifyPassword("dosen123", u.password_hash)) {
        const nextPass = lecturerPwdEnv || randomBytes(12).toString("base64url");
        updatePwd.run(hashPassword(nextPass), u.id);
      } else if (u.role === "student" && verifyPassword("mahasiswa123", u.password_hash)) {
        const nextPass = studentPwdEnv || randomBytes(12).toString("base64url");
        updatePwd.run(hashPassword(nextPass), u.id);
      }
    }

    // Ensure classes exist and link existing students without class_id
    const classCount = db.prepare("SELECT COUNT(*) as cnt FROM classes").get() as { cnt: number };
    const firstLecturer = existingUsers.find((u) => u.role === "lecturer");
    if (classCount.cnt === 0 && firstLecturer) {
      const uniqueClasses = Array.from(
        new Set(existingUsers.map((u) => u.class_name).filter((c): c is string => Boolean(c)))
      );
      if (uniqueClasses.length === 0) uniqueClasses.push("RPL-1A");

      const insertClass = db.prepare(
        `INSERT INTO classes (id, name, code, lecturer_id, require_approval, created_at)
         VALUES (?, ?, ?, ?, 1, ?)`
      );
      const linkUsers = db.prepare("UPDATE users SET class_id = ? WHERE class_name = ?");
      for (const clsName of uniqueClasses) {
        const cid = randomUUID();
        const prefix = clsName.replace(/[^A-Z0-9]/gi, "").toUpperCase();
        const code = `${prefix}-${randomBytes(3).toString("hex").toUpperCase()}`;
        insertClass.run(cid, clsName, code, firstLecturer.id, now);
        linkUsers.run(cid, clsName);
      }
    }

    // Ensure any legacy class without a valid active lecturer owner is assigned to primary lecturer or superadmin
    const fallbackOwner = db
      .prepare(
        `SELECT id FROM users
         WHERE status = 'active' AND role IN ('lecturer', 'superadmin')
         ORDER BY CASE role WHEN 'lecturer' THEN 0 ELSE 1 END, created_at ASC
         LIMIT 1`
      )
      .get() as { id: string } | undefined;
    if (fallbackOwner) {
      db.prepare(
        `UPDATE classes SET lecturer_id = ?
         WHERE lecturer_id IS NULL OR lecturer_id = '' OR NOT EXISTS (
           SELECT 1 FROM users u WHERE u.id = classes.lecturer_id AND u.role IN ('lecturer', 'superadmin') AND u.status = 'active'
         )`
      ).run(fallbackOwner.id);
    }

    // Ensure at least one active superadmin exists on upgraded production volumes
    const existingSuperadmin = existingUsers.find((u) => u.role === "superadmin");
    if (!existingSuperadmin) {
      const superadminPass = superadminPwdEnv || randomBytes(12).toString("base64url");
      db.prepare(
        `INSERT INTO users (id, name, email, password_hash, role, nim, class_name, status, class_id, email_verified, created_at)
         VALUES (?, ?, ?, ?, 'superadmin', NULL, NULL, 'active', NULL, 1, ?)`
      ).run(
        randomUUID(),
        "Superadmin YTCode Edu",
        superadminEmail,
        hashPassword(superadminPass),
        now
      );
    } else if (superadminPwdEnv && !verifyPassword(superadminPwdEnv, existingSuperadmin.password_hash)) {
      // If superadmin was auto-seeded before SUPERADMIN_INITIAL_PASSWORD was configured (0 logins/resets), sync once
      const hasSession = db
        .prepare("SELECT 1 FROM sessions WHERE user_id = ? LIMIT 1")
        .get(existingSuperadmin.id);
      const hasReset = db
        .prepare("SELECT 1 FROM password_reset_tokens WHERE user_id = ? LIMIT 1")
        .get(existingSuperadmin.id);
      if (!hasSession && !hasReset) {
        updatePwd.run(hashPassword(superadminPwdEnv), existingSuperadmin.id);
      }
    }

    // Normalize legacy XP on theory steps (materi / materi-teks should always be 0 XP)
    const theoryStepIds = COURSES.flatMap((c) =>
      flattenCourseSteps(c)
        .filter((item) => item.step.jenis === "materi" || item.step.jenis === "materi-teks")
        .map((item) => item.step.id)
    );
    if (theoryStepIds.length > 0) {
      const placeholders = theoryStepIds.map(() => "?").join(", ");
      db.prepare(
        `UPDATE step_progress SET xp_earned = 0 WHERE step_id IN (${placeholders}) AND xp_earned > 0`
      ).run(...theoryStepIds);
    }
  }

  globalThis.__ytcodeSeeded = true;
}
