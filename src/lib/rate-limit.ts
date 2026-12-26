import { getDb } from "./db";

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
}

export function checkRateLimit(
  key: string,
  maxAttempts: number,
  windowSeconds: number
): RateLimitResult {
  const db = getDb();
  const nowMs = Date.now();
  const row = db
    .prepare("SELECT count, window_start FROM rate_limits WHERE key = ?")
    .get(key) as { count: number; window_start: string } | undefined;

  if (!row) {
    db.prepare("INSERT INTO rate_limits (key, count, window_start) VALUES (?, 1, ?)").run(
      key,
      new Date(nowMs).toISOString()
    );
    return { allowed: true, retryAfterSeconds: 0 };
  }

  const startMs = new Date(row.window_start).getTime();
  const elapsedSec = Math.floor((nowMs - startMs) / 1000);

  if (elapsedSec >= windowSeconds) {
    db.prepare("UPDATE rate_limits SET count = 1, window_start = ? WHERE key = ?").run(
      new Date(nowMs).toISOString(),
      key
    );
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (row.count >= maxAttempts) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, windowSeconds - elapsedSec),
    };
  }

  db.prepare("UPDATE rate_limits SET count = count + 1 WHERE key = ?").run(key);
  return { allowed: true, retryAfterSeconds: 0 };
}

export function resetRateLimit(key: string): void {
  const db = getDb();
  db.prepare("DELETE FROM rate_limits WHERE key = ?").run(key);
}

export function getClientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  const realIp = req.headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  return "unknown";
}
