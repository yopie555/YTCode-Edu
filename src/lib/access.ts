import type { DatabaseSync } from "node:sqlite";
import { COURSES } from "@/data/courses";
import { getDb } from "./db";
import type { CourseDefinition, UserPublic, UserRole } from "@/types/course";

const VALID_COURSE_IDS = new Set(COURSES.map((c) => c.id));

/**
 * Parses `classes.allowed_courses` JSON.
 * Returns `null` when unset/unconfigured (legacy classes retain access to all courses).
 * Returns `string[]` (possibly empty) when explicitly configured.
 */
export function parseAllowedCourseIds(raw: string | null | undefined): string[] | null {
  if (raw === null || raw === undefined || raw.trim() === "") {
    return null;
  }
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    return parsed.filter(
      (id): id is string => typeof id === "string" && VALID_COURSE_IDS.has(id)
    );
  } catch {
    return null;
  }
}

export function serializeAllowedCourseIds(
  ids: string[] | null | undefined
): string | null {
  if (ids === null || ids === undefined) return null;
  const unique = Array.from(new Set(ids.filter((id) => VALID_COURSE_IDS.has(id))));
  return JSON.stringify(unique);
}

export function getAllowedCourseIdsForClass(
  classId: string | null | undefined,
  db: DatabaseSync = getDb()
): string[] | null {
  if (!classId) return null;
  const row = db
    .prepare("SELECT allowed_courses FROM classes WHERE id = ?")
    .get(classId) as { allowed_courses: string | null } | undefined;
  if (!row) return null;
  return parseAllowedCourseIds(row.allowed_courses);
}

export function getAllowedCourseIdsForUser(
  user: Pick<UserPublic, "id" | "role" | "classId">,
  db: DatabaseSync = getDb()
): string[] | null {
  if (user.role === "lecturer" || user.role === "superadmin") {
    return null;
  }
  let resolvedClassId = user.classId;
  if (!resolvedClassId) {
    const row = db
      .prepare("SELECT class_id FROM users WHERE id = ?")
      .get(user.id) as { class_id: string | null } | undefined;
    resolvedClassId = row?.class_id ?? null;
  }
  return getAllowedCourseIdsForClass(resolvedClassId, db);
}

export function getAllowedCoursesForUser(
  user: Pick<UserPublic, "id" | "role" | "classId">,
  db: DatabaseSync = getDb()
): CourseDefinition[] {
  const allowedIds = getAllowedCourseIdsForUser(user, db);
  if (allowedIds === null) return COURSES;
  const allowedSet = new Set(allowedIds);
  return COURSES.filter((c) => allowedSet.has(c.id));
}

export function canUserAccessCourse(
  user: Pick<UserPublic, "id" | "role" | "classId">,
  courseId: string,
  db: DatabaseSync = getDb()
): boolean {
  if (!VALID_COURSE_IDS.has(courseId)) return false;
  if (user.role === "lecturer" || user.role === "superadmin") return true;
  const allowedIds = getAllowedCourseIdsForUser(user, db);
  if (allowedIds === null) return true;
  return allowedIds.includes(courseId);
}

export function canUserManageClass(
  user: { id: string; role: UserRole },
  classRow: { lecturer_id: string | null }
): boolean {
  if (user.role === "superadmin") return true;
  if (user.role === "lecturer") {
    return Boolean(classRow.lecturer_id && classRow.lecturer_id === user.id);
  }
  return false;
}

export function canUserManageStudent(
  user: { id: string; role: UserRole },
  studentClassId: string | null | undefined,
  db: DatabaseSync = getDb()
): boolean {
  if (user.role === "superadmin") return true;
  if (user.role !== "lecturer" || !studentClassId) return false;
  const cls = db
    .prepare("SELECT lecturer_id FROM classes WHERE id = ?")
    .get(studentClassId) as { lecturer_id: string | null } | undefined;
  return Boolean(cls && cls.lecturer_id === user.id);
}
