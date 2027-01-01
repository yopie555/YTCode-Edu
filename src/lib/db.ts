import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "ytcode.db");

declare global {
  var __ytcodeDb: DatabaseSync | undefined;
}

function ensureColumn(db: DatabaseSync, table: string, column: string, definition: string): void {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all() as Array<{ name: string }>;
  if (!cols.some((c) => c.name === column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
}

export function initSchema(db: DatabaseSync): void {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('student', 'lecturer', 'superadmin')),
      nim TEXT,
      class_name TEXT,
      status TEXT NOT NULL DEFAULT 'active',
      class_id TEXT,
      email_verified INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      token_hash TEXT NOT NULL UNIQUE,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS classes (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      code TEXT NOT NULL UNIQUE,
      lecturer_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      require_approval INTEGER NOT NULL DEFAULT 1,
      allowed_courses TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS password_reset_tokens (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      token_hash TEXT NOT NULL UNIQUE,
      expires_at TEXT NOT NULL,
      used_at TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS rate_limits (
      key TEXT PRIMARY KEY,
      count INTEGER NOT NULL,
      window_start TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS step_progress (
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      course_id TEXT NOT NULL,
      step_id TEXT NOT NULL,
      status TEXT NOT NULL CHECK(status IN ('in_progress', 'done', 'skipped')),
      xp_earned INTEGER NOT NULL DEFAULT 0,
      last_code TEXT,
      attempts INTEGER NOT NULL DEFAULT 0,
      paste_blocked_count INTEGER NOT NULL DEFAULT 0,
      viewed_answer INTEGER NOT NULL DEFAULT 0,
      hint_used INTEGER NOT NULL DEFAULT 0,
      suspicious_bursts INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL,
      PRIMARY KEY (user_id, course_id, step_id)
    );

    CREATE TABLE IF NOT EXISTS step_drafts (
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      course_id TEXT NOT NULL,
      step_id TEXT NOT NULL,
      code TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      PRIMARY KEY (user_id, course_id, step_id)
    );

    CREATE TABLE IF NOT EXISTS exam_attempts (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      course_id TEXT NOT NULL,
      question_ids TEXT NOT NULL,
      option_orders TEXT NOT NULL,
      answers TEXT,
      score INTEGER,
      total_questions INTEGER NOT NULL,
      passed INTEGER NOT NULL DEFAULT 0,
      started_at TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      submitted_at TEXT
    );

    CREATE TABLE IF NOT EXISTS course_deadlines (
      id TEXT PRIMARY KEY,
      class_id TEXT NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
      course_id TEXT NOT NULL,
      due_at TEXT NOT NULL,
      note TEXT,
      created_by TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      UNIQUE(class_id, course_id)
    );

    CREATE TABLE IF NOT EXISTS announcements (
      id TEXT PRIMARY KEY,
      class_id TEXT,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      author_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS student_feedback (
      id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      lecturer_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      course_id TEXT NOT NULL,
      step_id TEXT,
      comment TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions(token_hash);
    CREATE INDEX IF NOT EXISTS idx_progress_user ON step_progress(user_id);
    CREATE INDEX IF NOT EXISTS idx_progress_course ON step_progress(course_id);
    CREATE INDEX IF NOT EXISTS idx_exam_user_course ON exam_attempts(user_id, course_id);
    CREATE INDEX IF NOT EXISTS idx_feedback_student ON student_feedback(student_id);
  `);

  ensureColumn(db, "users", "status", "TEXT NOT NULL DEFAULT 'active'");
  ensureColumn(db, "users", "class_id", "TEXT");
  ensureColumn(db, "users", "email_verified", "INTEGER NOT NULL DEFAULT 1");
  ensureColumn(db, "classes", "allowed_courses", "TEXT");
  ensureColumn(db, "step_progress", "hint_used", "INTEGER NOT NULL DEFAULT 0");
  ensureColumn(db, "step_progress", "suspicious_bursts", "INTEGER NOT NULL DEFAULT 0");

  // Migrate existing SQLite volume tables whose CHECK constraint excludes 'superadmin'
  const usersTable = db
    .prepare("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'users'")
    .get() as { sql?: string } | undefined;
  if (usersTable?.sql && !usersTable.sql.includes("'superadmin'")) {
    db.exec(`
      PRAGMA foreign_keys = OFF;
      BEGIN TRANSACTION;
      CREATE TABLE users_migrated (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL CHECK(role IN ('student', 'lecturer', 'superadmin')),
        nim TEXT,
        class_name TEXT,
        status TEXT NOT NULL DEFAULT 'active',
        class_id TEXT,
        email_verified INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL
      );
      INSERT INTO users_migrated (id, name, email, password_hash, role, nim, class_name, status, class_id, email_verified, created_at)
      SELECT id, name, email, password_hash, role, nim, class_name, status, class_id, email_verified, created_at FROM users;
      DROP TABLE users;
      ALTER TABLE users_migrated RENAME TO users;
      COMMIT;
      PRAGMA foreign_keys = ON;
    `);
  }
}

export function getDb(): DatabaseSync {
  if (globalThis.__ytcodeDb) {
    return globalThis.__ytcodeDb;
  }
  mkdirSync(DATA_DIR, { recursive: true });
  const db = new DatabaseSync(DB_PATH);
  initSchema(db);
  globalThis.__ytcodeDb = db;
  return db;
}
