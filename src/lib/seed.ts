import { randomUUID } from "node:crypto";
import { getDb } from "./db";
import { hashPassword } from "./auth";

declare global {
  var __ytcodeSeeded: boolean | undefined;
}

export function ensureSeeded(): void {
  if (globalThis.__ytcodeSeeded) return;
  const db = getDb();
  const existing = db.prepare("SELECT COUNT(*) as cnt FROM users").get() as { cnt: number };
  if (existing.cnt > 0) {
    globalThis.__ytcodeSeeded = true;
    return;
  }

  const now = new Date().toISOString();
  const insertUser = db.prepare(
    `INSERT INTO users (id, name, email, password_hash, role, nim, class_name, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  );

  const lecturerId = randomUUID();
  insertUser.run(
    lecturerId,
    "Dr. Budi Santoso, M.Kom.",
    "dosen@ytcode.ac.id",
    hashPassword("dosen123"),
    "lecturer",
    null,
    null,
    now
  );

  const sariId = randomUUID();
  insertUser.run(
    sariId,
    "Sari Wulandari",
    "sari@student.ac.id",
    hashPassword("mahasiswa123"),
    "student",
    "2401001",
    "RPL-1A",
    now
  );

  const andiId = randomUUID();
  insertUser.run(
    andiId,
    "Andi Pratama",
    "andi@student.ac.id",
    hashPassword("mahasiswa123"),
    "student",
    "2401002",
    "RPL-1A",
    now
  );

  const citraId = randomUUID();
  insertUser.run(
    citraId,
    "Citra Lestari",
    "citra@student.ac.id",
    hashPassword("mahasiswa123"),
    "student",
    "2401003",
    "TI-1B",
    now
  );

  const insertProgress = db.prepare(
    `INSERT INTO step_progress
      (user_id, course_id, step_id, status, xp_earned, last_code, attempts, paste_blocked_count, viewed_answer, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

  // Sample realistic progress for Sari across HTML & JS
  const sariHtmlDone = [
    ["h1", 10],
    ["h2", 10],
    ["h3", 30],
    ["h4", 10],
    ["h5", 30],
    ["h6", 20],
  ] as const;
  for (const [stepId, xp] of sariHtmlDone) {
    insertProgress.run(sariId, "html-dasar", stepId, "done", xp, null, 1, 0, 0, now);
  }
  const sariJsDone = [
    ["v1", 10],
    ["v2", 10],
    ["v3", 30],
    ["v4", 10],
    ["v5", 30],
    ["o1", 10],
    ["o2", 30],
  ] as const;
  for (const [stepId, xp] of sariJsDone) {
    insertProgress.run(sariId, "javascript-pemula", stepId, "done", xp, null, 2, 1, 0, now);
  }

  // Sample progress for Andi across HTML, CSS & JS
  const andiHtmlDone = [
    ["h1", 10],
    ["h2", 10],
    ["h3", 30],
    ["h4", 10],
    ["h5", 30],
    ["h6", 20],
    ["h7", 10],
    ["h8", 30],
    ["h9", 10],
    ["h10", 30],
    ["h11", 20],
    ["h12", 20],
  ] as const;
  for (const [stepId, xp] of andiHtmlDone) {
    insertProgress.run(andiId, "html-dasar", stepId, "done", xp, null, 1, 0, 0, now);
  }
  const andiCssDone = [
    ["c1", 10],
    ["c2", 30],
    ["c3", 10],
    ["c4", 30],
  ] as const;
  for (const [stepId, xp] of andiCssDone) {
    insertProgress.run(andiId, "css-dasar", stepId, "done", xp, null, 2, 0, 0, now);
  }

  // Sample progress for Citra (just started JS)
  insertProgress.run(citraId, "javascript-pemula", "v1", "done", 10, null, 1, 0, 0, now);
  insertProgress.run(citraId, "javascript-pemula", "v2", "done", 10, null, 1, 0, 0, now);
  insertProgress.run(citraId, "javascript-pemula", "v3", "skipped", 0, null, 1, 3, 1, now);

  globalThis.__ytcodeSeeded = true;
}
