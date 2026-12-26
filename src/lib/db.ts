import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "ytcode.db");

declare global {
  var __ytcodeDb: DatabaseSync | undefined;
}

function initSchema(db: DatabaseSync): void {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('student', 'lecturer')),
      nim TEXT,
      class_name TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      token_hash TEXT NOT NULL UNIQUE,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL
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

    CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions(token_hash);
    CREATE INDEX IF NOT EXISTS idx_progress_user ON step_progress(user_id);
    CREATE INDEX IF NOT EXISTS idx_progress_course ON step_progress(course_id);
  `);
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
